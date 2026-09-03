<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LeaveRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CalendarController extends Controller
{
    public function team(Request $request): JsonResponse
    {
        $user = $request->user();

        $requests = LeaveRequest::with([
            'user',
            'leaveType',
        ])
            ->where('status', 'approved')
            ->whereHas('user', function ($query) use ($user) {
                $query->where('manager_id', $user->id);
            })
            ->orderBy('start_date')
            ->get();

        $events = $requests->map(function ($request) {
            return [
                'id' => $request->id,

                'title' =>
                    $request->user->first_name
                    . ' '
                    . $request->user->last_name
                    . ' - '
                    . $request->leaveType->name,

                'start' => $request->start_date->toDateString(),

                // FullCalendar end date is exclusive
                'end' => $request->end_date
                    ->copy()
                    ->addDay()
                    ->toDateString(),

                'allDay' => true,

                'extendedProps' => [
                    'employee_id' => $request->user->id,
                    'employee_name' =>
                        $request->user->first_name
                        . ' '
                        . $request->user->last_name,
                    'leave_type' => $request->leaveType->name,
                    'duration' => (float) $request->duration,
                    'period_type' => $request->period_type,
                    'status' => $request->status,
                ],
            ];
        });

        return response()->json([
            'data' => $events,
        ]);
    }
    public function all(): JsonResponse
    {
        $requests = LeaveRequest::with([
            'user.department',
            'leaveType',
        ])
            ->where('status', 'approved')
            ->orderBy('start_date')
            ->get();

        $events = $requests->map(function ($request) {
            return [
                'id' => $request->id,

                'title' =>
                    $request->user->first_name
                    . ' '
                    . $request->user->last_name
                    . ' - '
                    . $request->leaveType->name,

                'start' => $request->start_date->toDateString(),

                'end' => $request->end_date
                    ->copy()
                    ->addDay()
                    ->toDateString(),

                'allDay' => true,

                'extendedProps' => [
                    'employee_id' => $request->user->id,
                    'employee_name' =>
                        $request->user->first_name
                        . ' '
                        . $request->user->last_name,
                    'department' =>
                        $request->user->department?->name,
                    'leave_type' => $request->leaveType->name,
                    'duration' => (float) $request->duration,
                ],
            ];
        });

        return response()->json([
            'data' => $events,
        ]);
    }
}