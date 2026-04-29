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
$service_key = trim($_POST['service_key'] ?? '');
$service_name = trim($_POST['service_name'] ?? '');
$service_phone = trim($_POST['service_phone'] ?? '');
$service_category = trim($_POST['service_category'] ?? 'General');

if ($service_key === '' || $service_name === '' || $service_phone === '') {
    echo json_encode(['status' => 'error', 'message' => 'Service data required']);
    exit;
}

$conn->query("INSERT IGNORE INTO user_stats (user_id) VALUES ($user_id)");

$check = $conn->prepare("SELECT id FROM favorites WHERE user_id = ? AND service_key = ?");
$check->bind_param("is", $user_id, $service_key);
$check->execute();
$result = $check->get_result();

if ($result->num_rows > 0) {
    $delete = $conn->prepare("DELETE FROM favorites WHERE user_id = ? AND service_key = ?");
    $delete->bind_param("is", $user_id, $service_key);
    $delete->execute();
    $delete->close();
    $action = 'removed';
} else {
    $insert = $conn->prepare(
        "INSERT INTO favorites (user_id, service_key, service_name, service_phone, service_category)
         VALUES (?, ?, ?, ?, ?)"
    );
    $insert->bind_param("issss", $user_id, $service_key, $service_name, $service_phone, $service_category);
    $insert->execute();
    $insert->close();
    $action = 'added';
}

$count_stmt = $conn->prepare("SELECT COUNT(*) AS count FROM favorites WHERE user_id = ?");
$count_stmt->bind_param("i", $user_id);
$count_stmt->execute();
$heart_count = (int) $count_stmt->get_result()->fetch_assoc()['count'];
$count_stmt->close();

$stats = $conn->prepare("UPDATE user_stats SET heart_count = ? WHERE user_id = ?");
$stats->bind_param("ii", $heart_count, $user_id);
$stats->execute();
$stats->close();

echo json_encode([
    'status' => 'success',
    'action' => $action,
    'heart' => $heart_count
]);

$check->close();
$conn->close();
?>
