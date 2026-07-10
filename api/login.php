<?php
require_once __DIR__ . '/../includes/auth.php';

header('Content-Type: application/json');
startSecureSession();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Metodo nao permitido.']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$email = trim($input['email'] ?? '');
$password = $input['password'] ?? '';

if ($email === '' || $password === '') {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Preenche email e palavra-passe.']);
    exit;
}

$db = getDB();
$stmt = $db->prepare('SELECT id, nome, email, password_hash, role, ativo FROM utilizadores WHERE email = ?');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !$user['ativo'] || !password_verify($password, $user['password_hash'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Credenciais invalidas.']);
    exit;
}

// Regenera o ID de sessao para evitar session fixation
session_regenerate_id(true);

$_SESSION['user_id'] = $user['id'];
$_SESSION['user_nome'] = $user['nome'];
$_SESSION['user_role'] = $user['role'];

echo json_encode([
    'success' => true,
    'nome' => $user['nome'],
    'role' => $user['role'],
]);
