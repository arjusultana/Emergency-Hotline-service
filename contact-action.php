<?php
session_start();
header("Content-Type: application/json");

include "db.php";

$conn->query(
    "CREATE TABLE IF NOT EXISTS emergency_contacts (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      contact_name VARCHAR(120) NOT NULL,
      relation VARCHAR(80) NULL,
      phone VARCHAR(40) NOT NULL,
      email VARCHAR(190) NULL,
      is_primary TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_emergency_contacts_user (user_id),
      CONSTRAINT fk_emergency_contacts_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
    )"
);

if (!isset($_SESSION["user_id"])) {
    http_response_code(401);
    echo json_encode(["status" => "error", "message" => "Not logged in"]);
    exit;
}

$user_id = (int) $_SESSION["user_id"];
$method = $_SERVER["REQUEST_METHOD"];

if ($method === "GET") {
    $stmt = $conn->prepare(
        "SELECT id, contact_name, relation, phone, email, is_primary
         FROM emergency_contacts
         WHERE user_id = ?
         ORDER BY is_primary DESC, created_at DESC"
    );
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    $contacts = [];
    while ($row = $result->fetch_assoc()) {
        $row["id"] = (int) $row["id"];
        $row["is_primary"] = (int) $row["is_primary"];
        $contacts[] = $row;
    }
    $stmt->close();
    echo json_encode(["status" => "success", "contacts" => $contacts]);
    $conn->close();
    exit;
}

if ($method === "POST") {
    $action = $_POST["action"] ?? "add";

    if ($action === "delete") {
        $id = (int) ($_POST["id"] ?? 0);
        $stmt = $conn->prepare("DELETE FROM emergency_contacts WHERE id = ? AND user_id = ?");
        $stmt->bind_param("ii", $id, $user_id);
        $stmt->execute();
        $stmt->close();
        echo json_encode(["status" => "success"]);
        $conn->close();
        exit;
    }

    $name = trim($_POST["contact_name"] ?? "");
    $relation = trim($_POST["relation"] ?? "");
    $phone = trim($_POST["phone"] ?? "");
    $email = trim($_POST["email"] ?? "");
    $is_primary = (int) ($_POST["is_primary"] ?? 0);

    if ($name === "" || $phone === "") {
        echo json_encode(["status" => "error", "message" => "Name and phone are required."]);
        exit;
    }

    if ($is_primary === 1) {
        $clear = $conn->prepare("UPDATE emergency_contacts SET is_primary = 0 WHERE user_id = ?");
        $clear->bind_param("i", $user_id);
        $clear->execute();
        $clear->close();
    }

    $stmt = $conn->prepare(
        "INSERT INTO emergency_contacts (user_id, contact_name, relation, phone, email, is_primary)
         VALUES (?, ?, ?, ?, ?, ?)"
    );
    $stmt->bind_param("issssi", $user_id, $name, $relation, $phone, $email, $is_primary);
    $stmt->execute();
    $stmt->close();

    echo json_encode(["status" => "success", "message" => "Emergency contact saved"]);
    $conn->close();
    exit;
}

http_response_code(405);
echo json_encode(["status" => "error", "message" => "Method not allowed"]);
?>
