<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('replacement_plans', function (Blueprint $table) {
            $table->id();

            $table->foreignId('leave_request_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->foreignId('replacement_user_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->enum('plan_type', [
                'replacement',
                'makeup'
            ]);

            $table->date('makeup_date')->nullable();

            $table->text('description')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('replacement_plans');
    }
};