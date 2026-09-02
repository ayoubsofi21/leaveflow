<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Department;

class DepartmentSeeder extends Seeder
{
    public function run(): void
    {
        Department::create([
            'name' => 'Administration',
            'code' => 'ADMIN',
        ]);

        Department::create([
            'name' => 'Ressources Humaines',
            'code' => 'RH',
        ]);

        Department::create([
            'name' => 'Informatique',
            'code' => 'IT',
        ]);
    }
}