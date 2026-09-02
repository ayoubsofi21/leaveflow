<?php

namespace App\Http\Requests;

use App\Models\LeaveType;
use Illuminate\Foundation\Http\FormRequest;

class StoreLeaveRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'leave_type_id' => [
                'required',
                'exists:leave_types,id',
            ],

            'start_date' => [
                'required',
                'date',
            ],

            'end_date' => [
                'required',
                'date',
                'after_or_equal:start_date',
            ],

            'period_type' => [
                'required',
                'in:full_day,morning,afternoon',
            ],

            'reason' => [
                'nullable',
                'string',
                'max:1000',
            ],

            'attachment' => [
                'nullable',
                'file',
                'mimes:pdf,jpg,jpeg,png',
                'max:5120',
            ],

            'replacement_plan' => [
                'nullable',
                'array',
            ],

            'replacement_plan.plan_type' => [
                'nullable',
                'in:replacement,makeup',
            ],

            'replacement_plan.replacement_user_id' => [
                'nullable',
                'exists:users,id',
            ],

            'replacement_plan.makeup_date' => [
                'nullable',
                'date',
            ],

            'replacement_plan.description' => [
                'nullable',
                'string',
                'max:1000',
            ],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            $leaveType = LeaveType::find($this->leave_type_id);

            if (!$leaveType) {
                return;
            }

            // Attachment required for sickness or other document-based leave
            if ($leaveType->requires_document && !$this->hasFile('attachment')) {
                $validator->errors()->add(
                    'attachment',
                    'Un justificatif est obligatoire pour ce type de congé.'
                );
            }

            // Trainers must provide a continuity plan
            if ($this->user()?->hasRole('trainer')) {
                if (!$this->replacement_plan) {
                    $validator->errors()->add(
                        'replacement_plan',
                        'Un plan de continuité est obligatoire pour un formateur.'
                    );

                    return;
                }

                $planType = $this->replacement_plan['plan_type'] ?? null;

                if ($planType === 'replacement' &&
                    empty($this->replacement_plan['replacement_user_id'])) {

                    $validator->errors()->add(
                        'replacement_plan.replacement_user_id',
                        'Un collègue remplaçant est obligatoire.'
                    );
                }

                if ($planType === 'makeup' &&
                    empty($this->replacement_plan['makeup_date'])) {

                    $validator->errors()->add(
                        'replacement_plan.makeup_date',
                        'La date de rattrapage est obligatoire.'
                    );
                }
            }
        });
    }
}