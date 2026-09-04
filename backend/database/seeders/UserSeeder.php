<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $informatique = Department::where('code', 'IT')->first();
        $administration = Department::where('code', 'ADMIN')->first();

        $users = [
            [
                'first_name' => 'RH',
                'last_name' => 'ENAA',
                'email' => 'rh@enaa.ma',
                'role' => 'hr',
                'department_id' => $administration?->id,
            ],
            [
                'first_name' => 'Admin',
                'last_name' => 'ENAA',
                'email' => 'admin@enaa.ma',
                'role' => 'admin',
                'department_id' => $administration?->id,
            ],
            [
                'first_name' => 'Manager',
                'last_name' => 'ENAA',
                'email' => 'manager@enaa.ma',
                'role' => 'manager',
                'department_id' => $informatique?->id,
            ],
            [
                'first_name' => 'Employee',
                'last_name' => 'ENAA',
                'email' => 'employee@enaa.ma',
                'role' => 'employee',
                'department_id' => $informatique?->id,
            ],
            [
                'first_name' => 'Trainer',
                'last_name' => 'ENAA',
                'email' => 'trainer@enaa.ma',
                'role' => 'trainer',
                'department_id' => $informatique?->id,
            ],
        ];

        foreach ($users as $data) {
            $user = User::updateOrCreate(['email' => $data['email']], [
                'first_name' => $data['first_name'],
                'last_name' => $data['last_name'],
                'email' => $data['email'],
                'password' => Hash::make('password'),
                'department_id' => $data['department_id'],
                'position' => ucfirst($data['role']),
            ]);

            $user->syncRoles([$data['role']]);
        }

        $manager = User::where('email', 'manager@enaa.ma')->first();
        User::whereIn('email', ['employee@enaa.ma', 'trainer@enaa.ma'])
            ->update(['manager_id' => $manager?->id]);
    }
}