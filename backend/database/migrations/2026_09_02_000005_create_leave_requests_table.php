<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('leave_requests', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->foreignId('leave_type_id')
                ->constrained()
                ->restrictOnDelete();

            $table->date('start_date');
            $table->date('end_date');

            $table->decimal('duration', 5, 2);

            $table->enum('period_type', [
                'full_day',
                'morning',
                'afternoon'
            ])->default('full_day');

            $table->text('reason')->nullable();

            $table->string('attachment')->nullable();

            $table->enum('status', [
                'pending_manager',
                'rejected_manager',
                'pending_hr',
                'rejected_hr',
                'approved',
                'cancelled'
            ])->default('pending_manager');

            $table->text('manager_comment')->nullable();
            $table->text('hr_comment')->nullable();

            $table->timestamp('manager_approved_at')->nullable();
            $table->timestamp('hr_approved_at')->nullable();

            $table->timestamps();

            $table->index([
                'user_id',
                'status'
            ]);

            $table->index([
                'start_date',
                'end_date'
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('leave_requests');
    }
};