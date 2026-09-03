<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LeaveRequest;
use App\Services\LeaveCalculatorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Notifications\LeaveRequestStatusNotification;

class LeaveRequestController extends Controller
{
    /**
     * Create a leave request
     */
    public function store(
        Request $request,
        LeaveCalculatorService $calculator
    ): JsonResponse {
        $data = $request->validate([
            'leave_type_id' => ['required', 'exists:leave_types,id'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'period_type' => [
                'required',
                'in:full_day,morning,afternoon',
            ],
            'reason' => ['nullable', 'string', 'max:1000'],
        ]);

        $duration = $calculator->calculate(
            $data['start_date'],
            $data['end_date'],
            $data['period_type']
        );

        $leaveRequest = LeaveRequest::create([
            'user_id' => $request->user()->id,
            'leave_type_id' => $data['leave_type_id'],
            'start_date' => $data['start_date'],
            'end_date' => $data['end_date'],
            'period_type' => $data['period_type'],
            'reason' => $data['reason'] ?? null,
            'duration' => $duration,
            'status' => 'pending_manager',
        ]);
        if ($user->manager) {
            $user->manager->notify(
                new LeaveRequestStatusNotification(
                    $leaveRequest->load('leaveType'),
                    'Une nouvelle demande de congé nécessite votre validation.'
                )
            );
        }
        return response()->json([
            'message' => 'Demande de congé créée avec succès.',
            'leave_request' => [
                'id' => $leaveRequest->id,
                'status' => $leaveRequest->status,
                'duration' => $leaveRequest->duration,
            ],
        ], 201);
    }

    /**
     * Calculate leave duration
     */
    public function calculate(
        Request $request,
        LeaveCalculatorService $calculator
    ): JsonResponse {
        $data = $request->validate([
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'period_type' => [
                'required',
                'in:full_day,morning,afternoon',
            ],
        ]);

        $duration = $calculator->calculate(
            $data['start_date'],
            $data['end_date'],
            $data['period_type']
        );

        return response()->json([
            'start_date' => $data['start_date'],
            'end_date' => $data['end_date'],
            'period_type' => $data['period_type'],
            'duration' => $duration,
        ]);
    }
}