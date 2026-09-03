<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\LeaveRequestController;
use App\Http\Controllers\Api\ManagerApprovalController;
use App\Http\Controllers\Api\HrApprovalController;
use App\Http\Controllers\Api\LeaveBalanceController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\CalendarController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\LeaveTypeController;
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });

});

Route::middleware('auth:sanctum')->group(function () {
     Route::get('/leave-types', [LeaveTypeController::class, 'index']);
     Route::get(
        '/leave-requests',
        [LeaveRequestController::class, 'index']
    );

    Route::post(
        '/leave-requests',
        [LeaveRequestController::class, 'store']
    );

    Route::get(
        '/leave-requests/{leaveRequest}',
        [LeaveRequestController::class, 'show']
    );

    Route::post(
        '/leave-requests/calculate',
        [LeaveRequestController::class, 'calculate']
    );
      // Manager
    Route::prefix('manager')->group(function () {

        Route::get(
            '/leave-requests',
            [ManagerApprovalController::class, 'index']
        );

        Route::post(
            '/leave-requests/{leaveRequest}/approve',
            [ManagerApprovalController::class, 'approve']
        );

        Route::post(
            '/leave-requests/{leaveRequest}/reject',
            [ManagerApprovalController::class, 'reject']
        );
    });
       // HR
    Route::prefix('hr')->group(function () {

        Route::get(
            '/leave-requests',
            [HrApprovalController::class, 'index']
        );

        Route::post(
            '/leave-requests/{leaveRequest}/approve',
            [HrApprovalController::class, 'approve']
        );

        Route::post(
            '/leave-requests/{leaveRequest}/reject',
            [HrApprovalController::class, 'reject']
        );
    });
    // Employee dashboard
    Route::get(
        '/dashboard/employee',
        [DashboardController::class, 'employee']
    );

    // Leave balances
    Route::get(
        '/leave-balances',
        [LeaveBalanceController::class, 'index']
    );

    // Manager team calendar
    Route::get(
        '/calendar/team',
        [CalendarController::class, 'team']
    );
    Route::get(
    '/calendar/all',
    [CalendarController::class, 'all']
    );

    Route::prefix('notifications')->group(function () {

        Route::get(
            '/',
            [NotificationController::class, 'index']
        );

        Route::get(
            '/unread',
            [NotificationController::class, 'unread']
        );

        Route::post(
            '/{notification}/read',
            [NotificationController::class, 'markAsRead']
        );

        Route::post(
            '/read-all',
            [NotificationController::class, 'markAllAsRead']
        );

    });
});