<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\LeaveRequestController;
use App\Http\Controllers\Api\ManagerApprovalController;
use App\Http\Controllers\Api\HrApprovalController;
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });

});

Route::middleware('auth:sanctum')->group(function () {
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


});