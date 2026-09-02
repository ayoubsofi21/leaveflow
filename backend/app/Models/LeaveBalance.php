<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LeaveType extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'code',
        'description',
        'requires_document',
        'requires_balance',
        'monthly_acquisition',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'requires_document' => 'boolean',
            'requires_balance' => 'boolean',
            'is_active' => 'boolean',
            'monthly_acquisition' => 'decimal:2',
        ];
    }

    public function leaveRequests()
    {
        return $this->hasMany(LeaveRequest::class);
    }

    public function balances()
    {
        return $this->hasMany(LeaveBalance::class);
    }
}