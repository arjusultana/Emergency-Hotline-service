<?php
header("Content-Type: text/plain");

include "db.php";

$name = trim($_POST['name'] ?? '');
$email = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';

if ($name === '' || $email === '' || $password === '') {
    echo "error";
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo "error";
    exit;
}

if (strlen($password) < 6) {
    echo "error";
    exit;
}

$check = $conn->prepare("SELECT id FROM users WHERE email = ?");
$check->bind_param("s", $email);
$check->execute();
$result = $check->get_result();

if ($result->num_rows > 0) {
    echo "email_exists";
    $check->close();
    $conn->close();
    exit;
}

$hashedPassword = password_hash($password, PASSWORD_DEFAULT);
$role = strtolower($email) === "admin@emergency.local" ? "admin" : "user";

$insert = $conn->prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)");
$insert->bind_param("ssss", $name, $email, $hashedPassword, $role);

if ($insert->execute()) {
    echo "success";
} else {
    echo "error";
}

$insert->close();
$check->close();
$conn->close();
?>
