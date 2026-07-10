<?php
require_once __DIR__ . '/../includes/auth.php';

header('Content-Type: application/json');

$user = currentUser();

if (!$user) {
    http_response_code(401);
    echo json_encode(['success' => false]);
    exit;
}

echo json_encode(['success' => true, 'user' => $user]);
