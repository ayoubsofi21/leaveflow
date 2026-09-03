<?php

namespace App\Services;

use App\Models\LeaveRequest;
use App\Models\LeaveBalance;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use App\Models\User;
use App\Notifications\LeaveRequestStatusNotification;

class WorkflowEngineService
{
    public function managerApprove(
        LeaveRequest $leaveRequest,
        int $managerId
    ): LeaveRequest {
        if ($leaveRequest->status !== 'pending_manager') {
            throw ValidationException::withMessages([
                'status' => ['Cette demande ne peut plus être approuvée par le manager.'],
            ]);
        }

        if ($leaveRequest->user->manager_id !== $managerId) {
            throw ValidationException::withMessages([
                'authorization' => ['Vous ne pouvez pas traiter cette demande.'],
            ]);
        }

        $leaveRequest->update([
            'status' => 'pending_hr',
            'manager_approved_at' => now(),
        ]);
        $hrUsers = User::role('hr')->get();
        foreach ($hrUsers as $hr) {
            $hr->notify(
                new LeaveRequestStatusNotification(
                    $leaveRequest->load('leaveType'),
                    'Une demande de congé a été approuvée par le manager et nécessite votre validation.'
                )
            );
        }
        return $leaveRequest->fresh();
    }

    public function managerReject(
        LeaveRequest $leaveRequest,
        int $managerId,
        string $comment
    ): LeaveRequest {
        if ($leaveRequest->status !== 'pending_manager') {
            throw ValidationException::withMessages([
                'status' => ['Cette demande ne peut plus être rejetée par le manager.'],
            ]);
        }

        if ($leaveRequest->user->manager_id !== $managerId) {
            throw ValidationException::withMessages([
                'authorization' => ['Vous ne pouvez pas traiter cette demande.'],
            ]);
        }

        $leaveRequest->update([
            'status' => 'rejected_manager',
            'manager_comment' => $comment,
        ]);
        $leaveRequest->user->notify(
            new LeaveRequestStatusNotification(
                $leaveRequest->load('leaveType'),
                'Votre demande de congé a été rejetée par votre manager.'
            )
        );
        return $leaveRequest->fresh();
    }

    public function hrApprove(
        LeaveRequest $leaveRequest
    ): LeaveRequest {
        return DB::transaction(function () use ($leaveRequest) {

            $leaveRequest->refresh();

            if ($leaveRequest->status !== 'pending_hr') {
                throw ValidationException::withMessages([
                    'status' => [
                        'Cette demande ne peut plus être approuvée par les RH.'
                    ],
                ]);
            }

            $leaveType = $leaveRequest->leaveType;

            if ($leaveType->requires_balance) {

                $balance = LeaveBalance::where('user_id', $leaveRequest->user_id)
                    ->where('leave_type_id', $leaveRequest->leave_type_id)
                    ->where('year', $leaveRequest->start_date->year)
                    ->lockForUpdate()
                    ->first();

                if (!$balance) {
                    throw ValidationException::withMessages([
                        'balance' => [
                            'Aucun solde disponible pour ce type de congé.'
                        ],
                    ]);
                }

                if ($balance->remaining_days < $leaveRequest->duration) {
                    throw ValidationException::withMessages([
                        'balance' => [
                            'Le solde disponible est insuffisant.'
                        ],
                    ]);
                }

                $balance->used_days += $leaveRequest->duration;
                $balance->remaining_days -= $leaveRequest->duration;

                $balance->save();
            }

            $leaveRequest->update([
                'status' => 'approved',
                'hr_approved_at' => now(),
            ]);
            $leaveRequest->user->notify(
                new LeaveRequestStatusNotification(
                    $leaveRequest->load('leaveType'),
                    'Votre demande de congé a été approuvée par les ressources humaines.'
                )
            );
            return $leaveRequest->fresh();
        });
    }

    public function hrReject(
        LeaveRequest $leaveRequest,
        string $comment
    ): LeaveRequest {
        if ($leaveRequest->status !== 'pending_hr') {
            throw ValidationException::withMessages([
                'status' => [
                    'Cette demande ne peut plus être rejetée par les RH.'
                ],
            ]);
        }

        $leaveRequest->update([
            'status' => 'rejected_hr',
            'hr_comment' => $comment,
        ]);
        $leaveRequest->user->notify(
            new LeaveRequestStatusNotification(
                $leaveRequest->load('leaveType'),
                'Votre demande de congé a été rejetée par les ressources humaines.'
            )
        );
        return $leaveRequest->fresh();
    }
}