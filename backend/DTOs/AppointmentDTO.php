<?php
class AppointmentDTO
{
    public $id;
    public $user_id;
    public $title;
    public $appointment_date;
    public $created_at;

    public function __construct($id, $user_id, $title, $appointment_date, $created_at)
    {
        $this->id = $id;
        $this->user_id = $user_id;
        $this->title = $title;
        $this->appointment_date = $appointment_date;
        $this->created_at = $created_at;
    }
}
