<?php

namespace Database\Seeders;

use App\Models\LeaveType;
use Illuminate\Database\Seeder;

class LeaveTypeSeeder extends Seeder
{
    public function run(): void
    {
        LeaveType::updateOrCreate(['code' => 'PAID'], [
            'name' => 'Congés payés',
            'description' => 'Congés annuels payés',
            'requires_document' => false,
            'requires_balance' => true,
            'monthly_acquisition' => 1.50,
            'is_active' => true,
        ]);

        LeaveType::updateOrCreate(['code' => 'SICK'], [
            'name' => 'Congé maladie',
            'description' => 'Congé pour raison médicale',
            'requires_document' => true,
            'requires_balance' => false,
            'monthly_acquisition' => 0,
            'is_active' => true,
        ]);

        LeaveType::updateOrCreate(['code' => 'MARRIAGE'], [
            'name' => 'Congé mariage',
            'description' => 'Congé exceptionnel mariage',
            'requires_document' => true,
            'requires_balance' => false,
            'monthly_acquisition' => 0,
            'is_active' => true,
        ]);

        LeaveType::updateOrCreate(['code' => 'BIRTH'], [
            'name' => 'Congé naissance',
            'description' => 'Congé exceptionnel naissance',
            'requires_document' => true,
            'requires_balance' => false,
            'monthly_acquisition' => 0,
            'is_active' => true,
        ]);

        LeaveType::updateOrCreate(['code' => 'ABSENCE'], [
            'name' => 'Autorisation d’absence',
            'description' => 'Autorisation exceptionnelle d’absence',
            'requires_document' => false,
            'requires_balance' => false,
            'monthly_acquisition' => 0,
            'is_active' => true,
        ]);
    }
}