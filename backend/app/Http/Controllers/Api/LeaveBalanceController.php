<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LeaveBalanceController extends Controller
{
    public function all(): JsonResponse
    {
        return response()->json([
            'data' => \App\Models\LeaveBalance::with(['user.department', 'leaveType'])
                ->where('year', now()->year)
                ->orderBy('user_id')
                ->get(),
        ]);
    }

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

    public function update(Request $request, \App\Models\LeaveBalance $balance): JsonResponse
    {
        $data = $request->validate([
            'total_days' => ['required', 'numeric', 'min:0'],
            'remaining_days' => ['nullable', 'numeric', 'min:0'],
        ]);

        $usedDays = (float) $balance->used_days;
        $totalDays = (float) $data['total_days'];
        $remainingDays = array_key_exists('remaining_days', $data)
            ? (float) $data['remaining_days']
            : max($totalDays - $usedDays, 0);

        if ($remainingDays + $usedDays > $totalDays) {
            return response()->json([
                'message' => 'Le solde restant ne peut pas dépasser le quota disponible.',
            ], 422);
        }

        $balance->update([
            'total_days' => $totalDays,
            'remaining_days' => $remainingDays,
        ]);

        return response()->json([
            'message' => 'Quota mis à jour avec succès.',
            'data' => $balance->fresh('leaveType', 'user'),
        ]);
    }
}