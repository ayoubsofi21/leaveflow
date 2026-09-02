<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\LeaveCalculatorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LeaveRequestController extends Controller
{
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