<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    // Publico: envia uma nova mensagem
    case 'POST':
        $data = getJsonInput();
        requireFields($data, ['nome', 'email', 'mensagem']);

        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            jsonResponse(['success' => false, 'message' => 'Email invalido.'], 400);
        }

        $stmt = $db->prepare('INSERT INTO mensagens_contacto (nome, email, assunto, mensagem) VALUES (?, ?, ?, ?)');
        $stmt->execute([
            $data['nome'],
            $data['email'],
            $data['assunto'] ?? null,
            $data['mensagem'],
        ]);
        jsonResponse(['success' => true], 201);
        break;

    // Admin: listar mensagens recebidas
    case 'GET':
        requireRole(['super_admin', 'editor']);
        $stmt = $db->query('SELECT * FROM mensagens_contacto ORDER BY criado_em DESC');
        jsonResponse($stmt->fetchAll());
        break;

    // Admin: marcar como lida / apagar
    case 'PUT':
        requireRole(['super_admin', 'editor']);
        $data = getJsonInput();
        requireFields($data, ['id']);

        $stmt = $db->prepare('UPDATE mensagens_contacto SET lida = 1 WHERE id = ?');
        $stmt->execute([$data['id']]);
        jsonResponse(['success' => true]);
        break;

    case 'DELETE':
        requireRole(['super_admin', 'editor']);
        $data = getJsonInput();
        requireFields($data, ['id']);

        $stmt = $db->prepare('DELETE FROM mensagens_contacto WHERE id = ?');
        $stmt->execute([$data['id']]);
        jsonResponse(['success' => true]);
        break;

    default:
        jsonResponse(['success' => false, 'message' => 'Metodo nao permitido.'], 405);
}
