<?php
require_once __DIR__ . '/../config/db.php';

function startSecureSession(): void {
    if (session_status() === PHP_SESSION_NONE) {
        session_set_cookie_params([
            'lifetime' => 0,
            'path' => '/',
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        session_start();
    }
}

function isLoggedIn(): bool {
    startSecureSession();
    return isset($_SESSION['user_id']);
}

function currentUser(): ?array {
    startSecureSession();
    if (!isLoggedIn()) {
        return null;
    }
    return [
        'id' => $_SESSION['user_id'],
        'nome' => $_SESSION['user_nome'],
        'role' => $_SESSION['user_role'],
    ];
}

// Bloqueia o acesso se nao estiver autenticado
function requireLogin(): void {
    if (!isLoggedIn()) {
        http_response_code(401);
        header('Content-Type: application/json');
        echo json_encode(['success' => false, 'message' => 'Sessao invalida. Faz login novamente.']);
        exit;
    }
}

// Bloqueia o acesso se o utilizador nao tiver um dos niveis permitidos
// Ex: requireRole(['super_admin'])
function requireRole(array $allowedRoles): void {
    requireLogin();
    $user = currentUser();
    if (!in_array($user['role'], $allowedRoles, true)) {
        http_response_code(403);
        header('Content-Type: application/json');
        echo json_encode(['success' => false, 'message' => 'Nao tens permissao para esta acao.']);
        exit;
    }
}
