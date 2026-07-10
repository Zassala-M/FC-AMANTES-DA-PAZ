<?php
require_once __DIR__ . '/../includes/auth.php';

header('Content-Type: application/json');
startSecureSession();

$_SESSION = [];
session_destroy();

echo json_encode(['success' => true]);
