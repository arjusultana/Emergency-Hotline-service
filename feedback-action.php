<?php
session_start();
header("Content-Type: application/json");

include "db.php";

$conn->query(
    "CREATE TABLE IF NOT EXISTS app_feedback (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      user_id INT NULL,
      name VARCHAR(120) NULL,
      email VARCHAR(190) NULL,
      feedback_type VARCHAR(60) NOT NULL DEFAULT 'general',
      message TEXT NOT NULL,
      status VARCHAR(40) NOT NULL DEFAULT 'new',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_app_feedback_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE SET NULL
    )"
);

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "Method not allowed"]);
    exit;
}

$user_id = isset($_SESSION["user_id"]) ? (int) $_SESSION["user_id"] : null;
$name = trim($_POST["name"] ?? ($_SESSION["user_name"] ?? "Guest"));
$email = trim($_POST["email"] ?? ($_SESSION["user_email"] ?? ""));
$feedback_type = trim($_POST["feedback_type"] ?? "general");
$message = trim($_POST["message"] ?? "");

if ($message === "") {
    echo json_encode(["status" => "error", "message" => "Feedback message is required."]);
    exit;
}

if (!in_array($feedback_type, ["general", "wrong_number", "missing_service", "bug", "idea"], true)) {
    $feedback_type = "general";
}

if ($user_id === null) {
    $stmt = $conn->prepare(
        "INSERT INTO app_feedback (name, email, feedback_type, message)
         VALUES (?, ?, ?, ?)"
    );
    $stmt->bind_param("ssss", $name, $email, $feedback_type, $message);
} else {
    $stmt = $conn->prepare(
        "INSERT INTO app_feedback (user_id, name, email, feedback_type, message)
         VALUES (?, ?, ?, ?, ?)"
    );
    $stmt->bind_param("issss", $user_id, $name, $email, $feedback_type, $message);
}
$stmt->execute();
$stmt->close();

echo json_encode(["status" => "success", "message" => "Feedback saved"]);
$conn->close();
?>
