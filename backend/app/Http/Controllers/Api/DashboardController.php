<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LeaveRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function employee(Request $request): JsonResponse
    {
        $user = $request->user();

        $requests = LeaveRequest::with('leaveType')
            ->where('user_id', $user->id)
            ->latest()
            ->get();

        return response()->json([
            'user' => [
                'id' => $user->id,
                'full_name' => $user->first_name . ' ' . $user->last_name,
                'email' => $user->email,
                'position' => $user->position,
            ],

            'statistics' => [
                'total_requests' => $requests->count(),

                'pending_requests' => $requests
                    ->whereIn('status', [
                        'pending_manager',
                        'pending_hr',
                    ])
                    ->count(),

                'approved_requests' => $requests
                    ->where('status', 'approved')
                    ->count(),

                'rejected_requests' => $requests
                    ->whereIn('status', [
                        'rejected_manager',
                        'rejected_hr',
                    ])
                    ->count(),
            ],

            'recent_requests' => $requests
                ->take(5)
                ->values(),
        ]);
    }
}