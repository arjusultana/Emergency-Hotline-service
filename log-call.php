<?php
session_start();
header("Content-Type: application/json");

include "db.php";

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['status' => 'error', 'message' => 'Not logged in']);
    exit;
}

$user_id = (int) $_SESSION['user_id'];
$service_id = isset($_POST['service_id']) && $_POST['service_id'] !== '' ? (int) $_POST['service_id'] : null;
$service_name = trim($_POST['service_name'] ?? '');
$service_phone = trim($_POST['service_phone'] ?? '');
$duration = (int) ($_POST['duration'] ?? 0);
$status = trim($_POST['status'] ?? 'initiated');

if ($service_name === '' || $service_phone === '') {
    echo json_encode(['status' => 'error', 'message' => 'Service name and phone are required']);
    exit;
}

$conn->query("INSERT IGNORE INTO user_stats (user_id) VALUES ($user_id)");

$stmt = $conn->prepare(
    "INSERT INTO call_history
    (user_id, service_id, service_name, service_phone, call_duration_seconds, call_status)
    VALUES (?, ?, ?, ?, ?, ?)"
);

$stmt->bind_param(
    "iissis",
    $user_id,
    $service_id,
    $service_name,
    $service_phone,
    $duration,
    $status
);

if ($stmt->execute()) {
    $stat_stmt = $conn->prepare("UPDATE user_stats SET coin_count = GREATEST(coin_count - 20, 0) WHERE user_id = ?");
    $stat_stmt->bind_param("i", $user_id);
    $stat_stmt->execute();
    $stat_stmt->close();

    $coin_result = $conn->query("SELECT coin_count FROM user_stats WHERE user_id = $user_id")->fetch_assoc();

    echo json_encode([
        'status' => 'success',
        'id' => $conn->insert_id,
        'coin' => (int) $coin_result['coin_count']
    ]);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Could not save call']);
}

$stmt->close();
$conn->close();
?>
