<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LeaveBalanceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $balances = $request->user()
            ->leaveBalances()
            ->with('leaveType')
            ->where('year', now()->year)
            ->get();

        return response()->json([
            'year' => now()->year,
            'data' => $balances->map(function ($balance) {
                return [
                    'id' => $balance->id,
                    'leave_type' => [
                        'id' => $balance->leaveType->id,
                        'name' => $balance->leaveType->name,
                        'code' => $balance->leaveType->code,
                    ],
                    'total_days' => (float) $balance->total_days,
                    'used_days' => (float) $balance->used_days,
                    'remaining_days' => (float) $balance->remaining_days,
                ];
            }),
        ]);
    }
}