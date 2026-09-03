<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LeaveRequest;
use App\Services\WorkflowEngineService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HrApprovalController extends Controller
{
    public function index(): JsonResponse
    {
        $requests = LeaveRequest::with([
            'user.department',
            'leaveType',
            'replacementPlan',
        ])
            ->where('status', 'pending_hr')
            ->latest()
            ->get();

        return response()->json([
            'data' => $requests,
        ]);
    }

    public function approve(
        LeaveRequest $leaveRequest,
        WorkflowEngineService $workflow
    ): JsonResponse {

        $leaveRequest = $workflow->hrApprove($leaveRequest);

        return response()->json([
            'message' => 'Demande approuvée par les RH.',
            'data' => $leaveRequest,
        ]);
    }

    public function reject(
        Request $request,
        LeaveRequest $leaveRequest,
        WorkflowEngineService $workflow
    ): JsonResponse {

        $data = $request->validate([
            'comment' => [
                'required',
                'string',
                'max:1000',
            ],
        ]);

        $leaveRequest = $workflow->hrReject(
            $leaveRequest,
            $data['comment']
        );

        return response()->json([
            'message' => 'Demande rejetée par les RH.',
            'data' => $leaveRequest,
        ]);
    }
}