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

if ($action === "clear") {
    $stmt = $conn->prepare("DELETE FROM call_history WHERE user_id = ?");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $stmt->close();
    echo json_encode(["status" => "success"]);
} elseif ($action === "delete") {
    $id = (int) ($_POST['id'] ?? 0);
    $stmt = $conn->prepare("DELETE FROM call_history WHERE user_id = ? AND id = ?");
    $stmt->bind_param("ii", $user_id, $id);
    $stmt->execute();
    $stmt->close();
    echo json_encode(["status" => "success"]);
} else {
    echo json_encode(["status" => "error", "message" => "Unknown action"]);
}

$conn->close();
?>
