<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Models\ReplacementPlan;
use App\Services\LeaveCalculatorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Notifications\LeaveRequestStatusNotification;

class LeaveRequestController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $requests = LeaveRequest::with([
            'leaveType',
            'replacementPlan.replacementUser',
        ])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json([
            'data' => $requests,
        ]);
    }

    public function show(
        Request $request,
        LeaveRequest $leaveRequest
    ): JsonResponse {
        abort_unless(
            $leaveRequest->user_id === $request->user()->id,
            403,
            'Vous ne pouvez pas consulter cette demande.'
        );

        return response()->json([
            'data' => $leaveRequest->load([
                'leaveType',
                'replacementPlan.replacementUser',
            ]),
        ]);
    }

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
            'attachment' => ['nullable', 'file', 'max:5120', 'mimes:pdf,jpg,jpeg,png'],
            'replacement_plan.plan_type' => ['nullable', 'in:replacement,makeup'],
            'replacement_plan.replacement_user_id' => ['nullable', 'exists:users,id'],
            'replacement_plan.makeup_date' => ['nullable', 'date'],
            'replacement_plan.description' => ['nullable', 'string', 'max:1000'],
        ]);

        $duration = $calculator->calculate(
            $data['start_date'],
            $data['end_date'],
            $data['period_type']
        );

        $user = $request->user();
        $leaveType = LeaveType::findOrFail($data['leave_type_id']);

        if (!empty($data['replacement_plan']) && !$user->hasRole('trainer')) {
            return response()->json([
                'message' => 'Seuls les formateurs peuvent définir un plan de continuité.',
                'errors' => [
                    'replacement_plan' => ['Cette fonctionnalité est réservée aux formateurs.'],
                ],
            ], 422);
        }

        if ($user->hasRole('trainer') && empty($data['replacement_plan'])) {
            return response()->json([
                'message' => 'Un plan de continuité est obligatoire pour un formateur.',
                'errors' => [
                    'replacement_plan' => ['Choisissez un remplacement ou un report de cours.'],
                ],
            ], 422);
        }

        if ($leaveType->requires_document && !$request->hasFile('attachment')) {
            return response()->json([
                'message' => 'Un justificatif est obligatoire pour ce type de congé.',
                'errors' => [
                    'attachment' => ['Un justificatif est obligatoire pour ce type de congé.'],
                ],
            ], 422);
        }

        $leaveRequest = LeaveRequest::create([
            'user_id' => $user->id,
            'leave_type_id' => $data['leave_type_id'],
            'start_date' => $data['start_date'],
            'end_date' => $data['end_date'],
            'period_type' => $data['period_type'],
            'reason' => $data['reason'] ?? null,
            'attachment' => $request->hasFile('attachment')
                ? $request->file('attachment')->store('leave-attachments')
                : null,
            'duration' => $duration,
            'status' => 'pending_manager',
        ]);

        if (!empty($data['replacement_plan'])) {
            ReplacementPlan::create([
                'leave_request_id' => $leaveRequest->id,
                ...$data['replacement_plan'],
            ]);
        }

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
    public function display(request $request):JsonResponse{
        $users=LeaveRequest::with('user')->where('status','approved')->get();
        return response()->json([
            "message"=>"success",
            "data"=>$users
        ]);
    }
}