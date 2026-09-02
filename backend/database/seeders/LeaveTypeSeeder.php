<?php

namespace Database\Seeders;

use App\Models\LeaveType;
use Illuminate\Database\Seeder;

class LeaveTypeSeeder extends Seeder
{
    public function run(): void
    {
        LeaveType::create([
            'name' => 'Congés payés',
            'code' => 'PAID',
            'description' => 'Congés annuels payés',
            'requires_document' => false,
            'requires_balance' => true,
            'monthly_acquisition' => 1.50,
            'is_active' => true,
        ]);

        LeaveType::create([
            'name' => 'Congé maladie',
            'code' => 'SICK',
            'description' => 'Congé pour raison médicale',
            'requires_document' => true,
            'requires_balance' => false,
            'monthly_acquisition' => 0,
            'is_active' => true,
        ]);

        LeaveType::create([
            'name' => 'Congé mariage',
            'code' => 'MARRIAGE',
            'description' => 'Congé exceptionnel mariage',
            'requires_document' => true,
            'requires_balance' => false,
            'monthly_acquisition' => 0,
            'is_active' => true,
        ]);

        LeaveType::create([
            'name' => 'Congé naissance',
            'code' => 'BIRTH',
            'description' => 'Congé exceptionnel naissance',
            'requires_document' => true,
            'requires_balance' => false,
            'monthly_acquisition' => 0,
            'is_active' => true,
        ]);

        LeaveType::create([
            'name' => 'Autorisation d’absence',
            'code' => 'ABSENCE',
            'description' => 'Autorisation exceptionnelle d’absence',
            'requires_document' => false,
            'requires_balance' => false,
            'monthly_acquisition' => 0,
            'is_active' => true,
        ]);
    }
}