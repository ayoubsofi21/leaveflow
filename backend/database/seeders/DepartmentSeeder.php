<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Department;

class DepartmentSeeder extends Seeder
{
    public function run(): void
    {
        Department::updateOrCreate(['code' => 'ADMIN'], [
            'name' => 'Administration',
        ]);

        Department::updateOrCreate(['code' => 'RH'], [
            'name' => 'Ressources Humaines',
        ]);

        Department::updateOrCreate(['code' => 'IT'], [
            'name' => 'Informatique',
        ]);
    }
}