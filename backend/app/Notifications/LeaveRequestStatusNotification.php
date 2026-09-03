<?php

namespace App\Notifications;

use App\Models\LeaveRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
class LeaveRequestStatusNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public LeaveRequest $leaveRequest,
        public string $message
    ) {
    }

    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('ENAA-Leave - Mise à jour de votre demande')
            ->greeting('Bonjour ' . $notifiable->first_name . ',')
            ->line($this->message)
            ->line(
                'Type : ' . $this->leaveRequest->leaveType->name
            )
            ->line(
                'Période : '
                . $this->leaveRequest->start_date->format('d/m/Y')
                . ' → '
                . $this->leaveRequest->end_date->format('d/m/Y')
            )
            ->line(
                'Statut : ' . $this->leaveRequest->status
            );
    }

    public function toArray(object $notifiable): array
    {
        return [
            'leave_request_id' => $this->leaveRequest->id,
            'status' => $this->leaveRequest->status,
            'message' => $this->message,
        ];
    }
}