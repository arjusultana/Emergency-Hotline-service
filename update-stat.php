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
$action = $_POST['action'] ?? '';

$conn->query("INSERT IGNORE INTO user_stats (user_id) VALUES ($user_id)");

if ($action === "copy") {
    $stmt = $conn->prepare("UPDATE user_stats SET copy_count = copy_count + 1 WHERE user_id = ?");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $stmt->close();
} elseif ($action === "set_coins") {
    $coins = max(0, (int) ($_POST['coins'] ?? 0));
    $stmt = $conn->prepare("UPDATE user_stats SET coin_count = ? WHERE user_id = ?");
    $stmt->bind_param("ii", $coins, $user_id);
    $stmt->execute();
    $stmt->close();
} else {
    echo json_encode(["status" => "error", "message" => "Unknown action"]);
    $conn->close();
    exit;
}

$result = $conn->query("SELECT heart_count, coin_count, copy_count FROM user_stats WHERE user_id = $user_id")->fetch_assoc();

echo json_encode([
    "status" => "success",
    "stats" => [
        "heart" => (int) $result["heart_count"],
        "coin" => (int) $result["coin_count"],
        "copy" => (int) $result["copy_count"]
    ]
]);

$conn->close();
?>
