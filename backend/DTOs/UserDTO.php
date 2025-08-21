<?php
// backend/UserDTO.php

require_once __DIR__ . '/../entities/User.php';

class UserDTO {
    private $pdo;

    public function __construct(PDO $pdo) {
        $this->pdo = $pdo;
    }

    // Find user by email
    public function findByEmail(string $email): ?User {
        $stmt = $this->pdo->prepare("SELECT * FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $data = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($data) {
            return new User($data['id'], $data['username'], $data['email'], $data['password']);
        }
        return null;
    }

    // Create a new user
    public function create(User $user): bool {
        $stmt = $this->pdo->prepare("INSERT INTO users (username, email, password) VALUES (?, ?, ?)");
        return $stmt->execute([$user->username, $user->email, $user->password]);
    }
}
