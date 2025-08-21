<?php
session_start();
error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__.'/error_log.txt');

header('Content-Type: application/json');

// Log POST for debugging
file_put_contents(__DIR__.'/debug.txt', print_r($_POST, true));

// Load language
$lang = $_POST['lang'] ?? 'en';
$langFile = __DIR__ . "/../../$lang.json";
if (!file_exists($langFile)) $langFile = __DIR__ . "/../../en.json";
$translations = json_decode(file_get_contents($langFile), true);
if(!is_array($translations)) $translations = [];

// Helper function for translations
function t($key, $translations) {
    return $translations[$key] ?? $key;
}

// Include PDO and classes
// Include PDO and classes
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../entities/User.php';
require_once __DIR__ . '/../DTOs/UserDTO.php';

// Get form data
$name = trim($_POST['name'] ?? '');
$email = trim($_POST['email'] ?? '');
$password = trim($_POST['password'] ?? '');

if (empty($name) || empty($email) || empty($password)) {
    echo json_encode([
        "success" => false,
        "msg" => t('registrationFormError', $translations)
    ]);
    exit;
}

try {
    $userDTO = new UserDTO($pdo);

    // Check if email exists
    if ($userDTO->findByEmail($email)) {
        echo json_encode([
            "success" => false,
            "msg" => t('emailRegistered', $translations) ?? "Email already registered!"
        ]);
        exit;
    }

    // Hash password and create user
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
    $user = new User(null, $name, $email, $hashedPassword);

    if ($userDTO->create($user)) {
        echo json_encode([
            "success" => true,
            "msg" => t('registrationFormSuccess', $translations) ?? "Registration successful!"
        ]);
    } else {
        echo json_encode([
            "success" => false,
            "msg" => "Failed to create user"
        ]);
    }

} catch (PDOException $e) {
    echo json_encode([
        "success" => false,
        "msg" => "Database error: " . $e->getMessage()
    ]);
    exit;
}
