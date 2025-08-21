<?php
// backend/login.php
session_start();

// Error logging
error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/error_log.txt');

header('Content-Type: application/json');

// Include PDO connection and classes
// Include PDO connection and classes
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../entities/User.php';
require_once __DIR__ . '/../DTOs/UserDTO.php';

// Load language
$lang = $_POST['lang'] ?? 'en';
$langFile = __DIR__ . "/../../$lang.json";
if (!file_exists($langFile)) $langFile = __DIR__ . "/../../en.json";
$translations = json_decode(file_get_contents($langFile), true);
if (!is_array($translations)) $translations = [];

// Helper function for translations
function t($key, $translations)
{
    return $translations[$key] ?? $key;
}

// Get POST data
$email = trim($_POST['email'] ?? '');
$password = trim($_POST['password'] ?? '');

if (empty($email) || empty($password)) {
    echo json_encode([
        'success' => false,
        'msg' => t('loginFormError', $translations)
    ]);
    exit;
}

try {
    $userDTO = new UserDTO($pdo);

    // Find user by email
    $user = $userDTO->findByEmail($email);
    if (!$user) {
        echo json_encode([
            'success' => false,
            'msg' => t('loginFormError', $translations)
        ]);
        exit;
    }

    // Verify password
    if (!password_verify($password, $user->password)) {
        echo json_encode([
            'success' => false,
            'msg' => t('loginFormError', $translations)
        ]);
        exit;
    }

    // Login success: set session
    $_SESSION['user_id'] = $user->id;
    $_SESSION['username'] = $user->username;

    echo json_encode([
        'success' => true,
        'msg' => t('loginFormSuccess', $translations),
        'redirect' => 'dashboard.php'
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'msg' => "Database error: " . $e->getMessage()
    ]);
    exit;
}
