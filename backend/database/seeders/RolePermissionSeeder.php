<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            'employee',
            'trainer',
            'manager',
            'hr',
            'admin',
        ];

        foreach ($roles as $role) {
            Role::firstOrCreate([
                'name' => $role,
                'guard_name' => 'web',
            ]);
        }

        $permissions = [
            'view own leave requests',
            'create leave requests',
            'cancel own leave requests',

            'view team leave requests',
            'approve manager leave requests',
            'reject manager leave requests',

            'view all leave requests',
            'approve hr leave requests',
            'reject hr leave requests',

            'manage employees',
            'manage leave types',
            'manage leave quotas',
            'view hr dashboard',
            'export payroll reports',
            'view team calendar',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate([
                'name' => $permission,
                'guard_name' => 'web',
            ]);
        }

        Role::findByName('employee')->givePermissionTo([
            'view own leave requests',
            'create leave requests',
            'cancel own leave requests',
        ]);

        Role::findByName('trainer')->givePermissionTo([
            'view own leave requests',
            'create leave requests',
            'cancel own leave requests',
        ]);

        Role::findByName('manager')->givePermissionTo([
            'view own leave requests',
            'create leave requests',
            'cancel own leave requests',
            'view team leave requests',
            'approve manager leave requests',
            'reject manager leave requests',
            'view team calendar',
        ]);

        Role::findByName('hr')->givePermissionTo([
            'view all leave requests',
            'approve hr leave requests',
            'reject hr leave requests',
            'manage employees',
            'manage leave types',
            'manage leave quotas',
            'view hr dashboard',
            'export payroll reports',
            'view team calendar',
        ]);

        Role::findByName('admin')->syncPermissions(
            Permission::all()
        );
    }
}