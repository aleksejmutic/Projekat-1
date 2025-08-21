<?php
// backend/db.php

$host = "localhost";
$port = 3307;
$db   = "gdm_photographies";
$user = "root";  // default XAMPP MySQL user
$pass = "";      // default XAMPP MySQL password (empty by default)

try {
    $pdo = new PDO("mysql:host=$host;port=$port;dbname=$db;charset=utf8", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Database connection failed: " . $e->getMessage());
}
