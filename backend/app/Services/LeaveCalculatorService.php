<?php

namespace App\Services;

use App\Models\Holiday;
use Carbon\Carbon;
use Carbon\CarbonPeriod;

class LeaveCalculatorService
{
    /**
     * Calculate working days between two dates.
     *
     * full_day  = 1 day
     * morning   = 0.5 day
     * afternoon = 0.5 day
     */
    public function calculate(
        string $startDate,
        string $endDate,
        string $periodType = 'full_day'
    ): float {
        $start = Carbon::parse($startDate);
        $end = Carbon::parse($endDate);

        if ($start->gt($end)) {
            throw new \InvalidArgumentException(
                'La date de début doit être avant ou égale à la date de fin.'
            );
        }

        $holidays = Holiday::whereBetween('date', [
            $start->toDateString(),
            $end->toDateString(),
        ])
            ->pluck('date')
            ->map(fn ($date) => Carbon::parse($date)->toDateString())
            ->toArray();

        $days = 0;

        foreach (CarbonPeriod::create($start, $end) as $date) {
            // Saturday = 6, Sunday = 0
            if ($date->isWeekend()) {
                continue;
            }

            if (in_array($date->toDateString(), $holidays)) {
                continue;
            }

            $days++;
        }

        // Half day
        if ($periodType === 'morning' || $periodType === 'afternoon') {
            return $days > 0 ? $days - 0.5 : 0;
        }

        return $days;
    }
}