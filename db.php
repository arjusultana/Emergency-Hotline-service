<?php
$conn = new mysqli("localhost", "root", "", "emergency_db");

if($conn->connect_error){
    die("DB FAILED: " . $conn->connect_error);
}

$conn->set_charset("utf8mb4");
?>
