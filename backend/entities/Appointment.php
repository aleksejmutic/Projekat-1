<?php
require_once __DIR__ . '/../DTOs/AppointmentDTO.php';

class Appointment
{
    private $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function getUserAppointments($user_id)
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM appointments 
             WHERE user_id = :user_id 
             ORDER BY appointment_date ASC"
        );
        $stmt->execute(['user_id' => $user_id]);

        $appointments = [];
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            $appointments[] = new AppointmentDTO(
                $row['id'],
                $row['user_id'],
                $row['title'],
                $row['appointment_date'],
                $row['created_at']
            );
        }
        return $appointments;
    }

    public function addAppointment($user_id, $title, $date)
    {
        // ensure datetime is valid
        $dateTime = date("Y-m-d H:i:s", strtotime($date));

        $stmt = $this->pdo->prepare(
            "INSERT INTO appointments (user_id, title, appointment_date) 
             VALUES (:user_id, :title, :appointment_date)"
        );

        return $stmt->execute([
            'user_id'          => $user_id,
            'title'            => $title,
            'appointment_date' => $dateTime
        ]);
    }

    public function getAllAppointments()
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM appointments ORDER BY appointment_date ASC"
        );
        $stmt->execute();

        $appointments = [];
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            $appointments[] = new AppointmentDTO(
                $row['id'],
                $row['user_id'],
                $row['title'],
                $row['appointment_date'],
                $row['created_at']
            );
        }
        return $appointments;
    }
}
