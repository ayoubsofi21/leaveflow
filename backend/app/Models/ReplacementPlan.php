<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ReplacementPlan extends Model
{
    use HasFactory;

    protected $fillable = [
        'leave_request_id',
        'replacement_user_id',
        'plan_type',
        'makeup_date',
        'description',
    ];

    protected function casts(): array
    {
        return [
            'makeup_date' => 'date',
        ];
    }

    public function leaveRequest()
    {
        return $this->belongsTo(LeaveRequest::class);
    }

    public function replacementUser()
    {
        return $this->belongsTo(
            User::class,
            'replacement_user_id'
        );
    }
}