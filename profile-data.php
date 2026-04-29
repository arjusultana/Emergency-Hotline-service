<?php
session_start();
header("Content-Type: application/json");

include "db.php";

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(["status" => "error", "message" => "Not logged in"]);
    exit;
}

$user_id = (int) $_SESSION['user_id'];

$conn->query("INSERT IGNORE INTO user_stats (user_id) VALUES ($user_id)");

$fav_stmt = $conn->prepare(
    "SELECT service_key, service_name, service_phone, service_category
     FROM favorites
     WHERE user_id = ?
     ORDER BY created_at DESC"
);
$fav_stmt->bind_param("i", $user_id);
$fav_stmt->execute();
$fav_result = $fav_stmt->get_result();
$favorites = [];
while ($row = $fav_result->fetch_assoc()) {
    $favorites[] = $row;
}
$fav_stmt->close();

$heart_count = count($favorites);
$sync_stmt = $conn->prepare("UPDATE user_stats SET heart_count = ? WHERE user_id = ?");
$sync_stmt->bind_param("ii", $heart_count, $user_id);
$sync_stmt->execute();
$sync_stmt->close();

$stats_stmt = $conn->prepare("SELECT heart_count, coin_count, copy_count FROM user_stats WHERE user_id = ?");
$stats_stmt->bind_param("i", $user_id);
$stats_stmt->execute();
$stats = $stats_stmt->get_result()->fetch_assoc();
$stats_stmt->close();

$history_stmt = $conn->prepare(
    "SELECT id, service_name, service_phone, call_status, created_at
     FROM call_history
     WHERE user_id = ?
     ORDER BY created_at DESC
     LIMIT 50"
);
$history_stmt->bind_param("i", $user_id);
$history_stmt->execute();
$history_result = $history_stmt->get_result();
$history = [];
while ($row = $history_result->fetch_assoc()) {
    $history[] = [
        "id" => (int) $row["id"],
        "name" => $row["service_name"],
        "number" => $row["service_phone"],
        "service" => $row["call_status"],
        "date" => date("M d, Y", strtotime($row["created_at"])),
        "time" => date("h:i A", strtotime($row["created_at"]))
    ];
}
$history_stmt->close();

echo json_encode([
    "status" => "success",
    "stats" => [
        "heart" => (int) ($stats["heart_count"] ?? 0),
        "coin" => (int) ($stats["coin_count"] ?? 100),
        "copy" => (int) ($stats["copy_count"] ?? 0)
    ],
    "favorites" => $favorites,
    "history" => $history
]);

$conn->close();
?>
