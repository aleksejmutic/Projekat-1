<?php
session_start();
if (!isset($_SESSION['user_id'])) {
    header("Location: login.html");
    exit();
}

require_once __DIR__ . '/backend/entities/Appointment.php';
require_once __DIR__ . '/backend/db.php';

// Fetch the logged-in user's name
$stmt = $pdo->prepare("SELECT username, role FROM users WHERE id = ?");
$stmt->execute([$_SESSION['user_id']]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

$username = $user['username'] ?? 'User';
$userRole = $user['role'] ?? 'user';

$appointmentService = new Appointment($pdo);
// Fetch appointments based on role
if ($userRole === 'organizer') {
    $appointments = $appointmentService->getAllAppointments();
} else {
    $appointments = $appointmentService->getUserAppointments($_SESSION['user_id']);
}
?>

<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <title>Dashboard - GDM Photographies</title>
    <link rel="stylesheet" href="styles.css">
    <style>
        body {
            margin: 0;
            font-family: 'Nunito', sans-serif;
            background: var(--mid);
            color: var(--white);
            min-height: 100vh;
        }

        .navbar {
            margin: 0;
            position: fixed;
            top: 0;
            width: 100%;
            background: var(--dark);
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 10px 20px;
            font-size: 24px;
            font-weight: bold;
            color: var(--white);
            box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
            z-index: 1000;
            height: 75px;
        }

        .navbar form {
            display: flex;
            align-items: center;
            margin: 0;
            height: 100%;
        }

        .navbar form button {
            margin: 0;
            vertical-align: middle;
        }

        .auth-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: flex-start;
            min-height: calc(100vh - 80px);
            gap: 20px;
            padding: 100px 20px 20px;
        }

        .appointment-card {
            background: var(--dark);
            padding: 15px;
            border-radius: 6px;
            width: 100%;
            max-width: 500px;
            box-shadow: 0 2px 5px rgba(0, 0, 0, 0.3);
        }

        .button-group {
            display: flex;
            gap: 15px;
            margin-bottom: 20px;
        }

        .big-btn {
            padding: 16px 30px;
            font-size: 18px;
            border-radius: 8px;
            min-width: 200px;
        }

        .button-group button,
        form button {
            padding: 12px;
            border-radius: 6px;
            border: none;
            font-size: 16px;
            cursor: pointer;
            background: var(--white);
            color: var(--dark);
            transition: 0.3s;
        }

        .button-group button:hover,
        form button:hover {
            background: var(--light);
            color: var(--dark);
        }

        #newAppointmentForm input {
            padding: 14px 16px;
            font-size: 16px;
            border-radius: 8px;
            width: 300px;
            max-width: 100%;
            box-sizing: border-box;
        }

        #newAppointmentForm button {
            padding: 14px 16px;
            font-size: 16px;
            border-radius: 8px;
            min-width: 150px;
        }
    </style>
</head>

<body>
    <header class="navbar">
        <span data-i18n="appName">GDM Photographies</span>
        <div style="display: flex; align-items: center; gap: 15px;">
            <span id="username" data-username="<?= htmlspecialchars($username) ?>" data-i18n="welcomeUser">Welcome, <?= htmlspecialchars($username) ?></span>
            <form action="backend/dbOperations/logout.php" method="POST">
                <button type="submit" data-i18n="logout" class="btn-style">Logout</button>
            </form>
        </div>
    </header>

    <div class="auth-container">
        <h1 data-i18n="myAppointments">My Appointments</h1>
        <div class="button-group">
            <button onclick="showNewAppointmentForm()" data-i18n="newAppointment" class="btn-style big-btn">New Appointment</button>
        </div>

        <div id="newAppointmentForm" style="display:none; flex-direction: column; gap:10px;">
            <input type="text" id="appointmentTitle" data-i18n-placeholder="appointmentTitle" placeholder="Title">
            <input type="datetime-local" id="appointmentDate" data-i18n-placeholder="appointmentDate">
            <button onclick="createAppointment()" data-i18n="addAppointment" class="btn-style">Add</button>
        </div>

        <?php foreach ($appointments as $appt): ?>
            <div class="appointment-card">
                <strong><?= htmlspecialchars($appt->title) ?></strong><br>
                <?= date("d M Y H:i", strtotime($appt->appointment_date)) ?>
            </div>
        <?php endforeach; ?>
    </div>

    <script>
        // Add localization functionality to dashboard
        let translations = {};
        let currentLang = localStorage.getItem("selectedLang") || "en";

        async function loadLang(lang) {
            try {
                const res = await fetch(`${lang}.json`);
                translations = await res.json();
                currentLang = lang;
                updateText();
            } catch (err) {
                console.error(`Error loading language file: ${lang}.json`, err);
            }
        }

        function updateText() {
            document.querySelectorAll("[data-i18n]").forEach(el => {
                const key = el.getAttribute("data-i18n");
                if (translations[key]) {
                    let text = translations[key];
                    // Handle username replacement
                    if (text.includes("{username}")) {
                        const usernameEl = document.querySelector("#username");
                        const username = usernameEl ? usernameEl.dataset.username : "";
                        text = text.replace("{username}", username);
                    }
                    el.textContent = text;
                }
            });

            document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
                const key = el.getAttribute("data-i18n-placeholder");
                if (translations[key]) el.placeholder = translations[key];
            });
        }

        // Initialize localization on page load
        document.addEventListener("DOMContentLoaded", () => {
            loadLang(currentLang);
        });

        function showNewAppointmentForm() {
            document.getElementById('newAppointmentForm').style.display = 'flex';
        }

        async function createAppointment() {
            const title = document.getElementById('appointmentTitle').value;
            const date = document.getElementById('appointmentDate').value;

            if (!title || !date) {
                const alertMsg = translations["fillAllFields"] || "Please fill all fields";
                return alert(alertMsg);
            }

            const formData = new FormData();
            formData.append('title', title);
            formData.append('appointment_date', date);

            const res = await fetch('backend/dbOperations/addAppointment.php', {
                method: 'POST',
                body: formData
            });

            const data = await res.json();
            if (data.success) {
                location.reload();
            } else {
                const errorMsg = translations["appointmentError"] || data.msg || "Error adding appointment";
                alert(errorMsg);
            }
        }
    </script>
</body>

</html>