<?php
session_start();
header("Content-Type: application/json");

include "db.php";

$conn->query(
    "CREATE TABLE IF NOT EXISTS sos_alerts (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      user_id INT NULL,
      contact_id INT UNSIGNED NULL,
      contact_phone VARCHAR(40) NULL,
      latitude DECIMAL(10, 7) NULL,
      longitude DECIMAL(10, 7) NULL,
      message TEXT NOT NULL,
      status VARCHAR(40) NOT NULL DEFAULT 'created',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )"
);

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "Method not allowed"]);
    exit;
}

$user_id = isset($_SESSION["user_id"]) ? (int) $_SESSION["user_id"] : null;
$contact_id = (int) ($_POST["contact_id"] ?? 0);
$contact_phone = trim($_POST["contact_phone"] ?? "");
$latitude = $_POST["latitude"] !== "" ? (float) $_POST["latitude"] : null;
$longitude = $_POST["longitude"] !== "" ? (float) $_POST["longitude"] : null;
$message = trim($_POST["message"] ?? "");

if ($message === "") {
    echo json_encode(["status" => "error", "message" => "Alert message required."]);
    exit;
}

$contact_id_value = $contact_id > 0 ? $contact_id : null;

if ($user_id === null) {
    $stmt = $conn->prepare(
        "INSERT INTO sos_alerts (contact_phone, latitude, longitude, message)
         VALUES (?, ?, ?, ?)"
    );
    $stmt->bind_param("sdds", $contact_phone, $latitude, $longitude, $message);
} else {
    $stmt = $conn->prepare(
        "INSERT INTO sos_alerts (user_id, contact_id, contact_phone, latitude, longitude, message)
         VALUES (?, ?, ?, ?, ?, ?)"
    );
    $stmt->bind_param("iisdds", $user_id, $contact_id_value, $contact_phone, $latitude, $longitude, $message);
}

$stmt->execute();
$id = $conn->insert_id;
$stmt->close();

echo json_encode(["status" => "success", "id" => (int) $id]);
$conn->close();
?>
