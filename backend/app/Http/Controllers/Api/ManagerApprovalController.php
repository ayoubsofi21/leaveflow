<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LeaveRequest;
use App\Services\WorkflowEngineService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ManagerApprovalController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $requests = LeaveRequest::with([
            'user',
            'leaveType',
            'replacementPlan',
        ])
            ->whereHas('user', function ($query) use ($request) {
                $query->where('manager_id', $request->user()->id);
            })
            ->where('status', 'pending_manager')
            ->latest()
            ->get();

        return response()->json([
            'data' => $requests,
        ]);
    }

    public function approve(
        Request $request,
        LeaveRequest $leaveRequest,
        WorkflowEngineService $workflow
    ): JsonResponse {

        $leaveRequest = $workflow->managerApprove(
            $leaveRequest->load('user'),
            $request->user()->id
        );

        return response()->json([
            'message' => 'Demande approuvée par le manager.',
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

        $leaveRequest = $workflow->managerReject(
            $leaveRequest->load('user'),
            $request->user()->id,
            $data['comment']
        );

        return response()->json([
            'message' => 'Demande rejetée par le manager.',
            'data' => $leaveRequest,
        ]);
    }
}