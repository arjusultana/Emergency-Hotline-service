<?php
session_start();
header("Content-Type: application/json");

include "db.php";

$method = $_SERVER["REQUEST_METHOD"];

function ensure_reviews_table($conn) {
    $conn->query(
        "CREATE TABLE IF NOT EXISTS reviews (
          id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
          user_id INT NULL,
          service_key VARCHAR(120) NOT NULL,
          service_name VARCHAR(160) NOT NULL,
          rating TINYINT UNSIGNED NOT NULL,
          review_text TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_reviews_service (service_key),
          CONSTRAINT fk_reviews_user
            FOREIGN KEY (user_id) REFERENCES users(id)
            ON DELETE SET NULL
        )"
    );
}

ensure_reviews_table($conn);

if ($method === "GET") {
    $service_key = trim($_GET["service_key"] ?? "");
    if ($service_key === "") {
        echo json_encode(["status" => "error", "message" => "service_key required"]);
        exit;
    }

    $stmt = $conn->prepare(
        "SELECT r.rating, r.review_text, r.created_at, COALESCE(u.name, 'Emergency User') AS user_name
         FROM reviews r
         LEFT JOIN users u ON u.id = r.user_id
         WHERE r.service_key = ?
         ORDER BY r.created_at DESC
         LIMIT 50"
    );
    $stmt->bind_param("s", $service_key);
    $stmt->execute();
    $result = $stmt->get_result();

    $reviews = [];
    while ($row = $result->fetch_assoc()) {
        $reviews[] = [
            "rating" => (int) $row["rating"],
            "text" => $row["review_text"],
            "user_name" => $row["user_name"],
            "date" => date("M d, Y h:i A", strtotime($row["created_at"]))
        ];
    }
    $stmt->close();

    echo json_encode(["status" => "success", "reviews" => $reviews]);
    $conn->close();
    exit;
}

if ($method !== "POST") {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "Method not allowed"]);
    exit;
}

if (!isset($_SESSION["user_id"])) {
    http_response_code(401);
    echo json_encode(["status" => "error", "message" => "Please login to submit a review."]);
    exit;
}

$user_id = (int) $_SESSION["user_id"];
$service_key = trim($_POST["service_key"] ?? "");
$service_name = trim($_POST["service_name"] ?? "");
$rating = (int) ($_POST["rating"] ?? 0);
$review_text = trim($_POST["review_text"] ?? "");

if ($service_key === "" || $service_name === "" || $review_text === "" || $rating < 1 || $rating > 5) {
    echo json_encode(["status" => "error", "message" => "Valid service, rating, and review are required."]);
    exit;
}

$stmt = $conn->prepare(
    "INSERT INTO reviews (user_id, service_key, service_name, rating, review_text)
     VALUES (?, ?, ?, ?, ?)"
);
$stmt->bind_param("issis", $user_id, $service_key, $service_name, $rating, $review_text);
$stmt->execute();
$stmt->close();

echo json_encode(["status" => "success", "message" => "Review saved"]);
$conn->close();
?>
