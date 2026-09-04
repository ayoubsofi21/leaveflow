<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\Holiday;
use App\Models\LeaveBalance;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Models\ReplacementPlan;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        $year = now()->year;
        $manager = User::where('email', 'manager@enaa.ma')->firstOrFail();
        $employee = User::where('email', 'employee@enaa.ma')->firstOrFail();
        $trainer = User::where('email', 'trainer@enaa.ma')->firstOrFail();
        $paid = LeaveType::where('code', 'PAID')->firstOrFail();
        $sick = LeaveType::where('code', 'SICK')->firstOrFail();
        $absence = LeaveType::where('code', 'ABSENCE')->firstOrFail();

        $holidays = [
            [$year . '-01-01', 'Nouvel an'],
            [$year . '-05-01', 'Fête du Travail'],
            [$year . '-07-30', 'Fête du Trône'],
            [$year . '-11-06', 'Marche Verte'],
        ];

        foreach ($holidays as [$date, $name]) {
            Holiday::updateOrCreate(
                ['date' => $date],
                ['name' => $name, 'description' => 'Jour férié national']
            );
        }

        foreach ([$employee, $trainer, $manager] as $user) {
            LeaveBalance::updateOrCreate(
                [
                    'user_id' => $user->id,
                    'leave_type_id' => $paid->id,
                    'year' => $year,
                ],
                [
                    'total_days' => 22,
                    'used_days' => $user->id === $employee->id ? 3 : 0,
                    'remaining_days' => $user->id === $employee->id ? 19 : 22,
                ]
            );
        }

        $approved = LeaveRequest::updateOrCreate(
            [
                'user_id' => $employee->id,
                'leave_type_id' => $paid->id,
                'start_date' => $year . '-01-12',
                'end_date' => $year . '-01-14',
            ],
            [
                'period_type' => 'full_day',
                'reason' => 'Repos annuel planifié',
                'duration' => 3,
                'status' => 'approved',
                'manager_approved_at' => Carbon::create($year, 1, 5)->setTime(10, 0),
                'hr_approved_at' => Carbon::create($year, 1, 6)->setTime(11, 0),
            ]
        );

        $pending = LeaveRequest::updateOrCreate(
            [
                'user_id' => $employee->id,
                'leave_type_id' => $absence->id,
                'start_date' => $year . '-09-14',
                'end_date' => $year . '-09-14',
            ],
            [
                'period_type' => 'full_day',
                'reason' => 'Démarche administrative',
                'duration' => 1,
                'status' => 'pending_manager',
            ]
        );

        $trainerRequest = LeaveRequest::updateOrCreate(
            [
                'user_id' => $trainer->id,
                'leave_type_id' => $sick->id,
                'start_date' => $year . '-02-16',
                'end_date' => $year . '-02-17',
            ],
            [
                'period_type' => 'full_day',
                'reason' => 'Repos médical',
                'duration' => 2,
                'status' => 'pending_hr',
                'manager_comment' => null,
                'hr_comment' => null,
                'manager_approved_at' => Carbon::create($year, 2, 10)->setTime(9, 0),
                'hr_approved_at' => null,
            ]
        );

        ReplacementPlan::updateOrCreate(
            ['leave_request_id' => $trainerRequest->id],
            [
                'replacement_user_id' => $manager->id,
                'plan_type' => 'replacement',
                'description' => 'Le manager assure les séances prévues pendant l’absence.',
            ]
        );
    }
}
