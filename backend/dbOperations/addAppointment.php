<?php
session_start();
require_once __DIR__ . '/../entities/Appointment.php';
require_once __DIR__ . '/../db.php'; // this defines $pdo

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'msg' => 'Not logged in']);
    exit();
}

$title = $_POST['title'] ?? '';
$date  = $_POST['appointment_date'] ?? '';

if (!$title || !$date) {
    echo json_encode(['success' => false, 'msg' => 'All fields required']);
    exit();
}

$appointmentService = new Appointment($pdo); // ✅ use $pdo not $conn
$success = $appointmentService->addAppointment($_SESSION['user_id'], $title, $date);

echo json_encode([
    'success' => $success,
    'msg'     => $success ? 'Appointment added' : 'Error adding appointment'
]);
