<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $db->prepare('SELECT * FROM premios WHERE id = ?');
            $stmt->execute([$_GET['id']]);
            $premio = $stmt->fetch();
            jsonResponse($premio ?: ['success' => false, 'message' => 'Premio nao encontrado.'], $premio ? 200 : 404);
        }
        $stmt = $db->query('SELECT * FROM premios ORDER BY ano DESC');
        jsonResponse($stmt->fetchAll());
        break;

    case 'POST':
        requireRole(['super_admin', 'editor']);
        $data = getJsonInput();
        requireFields($data, ['titulo', 'ano']);

        $stmt = $db->prepare('INSERT INTO premios (titulo, ano, descricao, imagem) VALUES (?, ?, ?, ?)');
        $stmt->execute([
            $data['titulo'],
            $data['ano'],
            $data['descricao'] ?? null,
            $data['imagem'] ?? null,
        ]);
        jsonResponse(['success' => true, 'id' => $db->lastInsertId()], 201);
        break;

    case 'PUT':
        requireRole(['super_admin', 'editor']);
        $data = getJsonInput();
        requireFields($data, ['id']);

        $stmt = $db->prepare('UPDATE premios SET titulo=?, ano=?, descricao=?, imagem=? WHERE id=?');
        $stmt->execute([
            $data['titulo'],
            $data['ano'],
            $data['descricao'] ?? null,
            $data['imagem'] ?? null,
            $data['id'],
        ]);
        jsonResponse(['success' => true]);
        break;

    case 'DELETE':
        requireRole(['super_admin', 'editor']);
        $data = getJsonInput();
        requireFields($data, ['id']);

        $stmt = $db->prepare('DELETE FROM premios WHERE id = ?');
        $stmt->execute([$data['id']]);
        jsonResponse(['success' => true]);
        break;

    default:
        jsonResponse(['success' => false, 'message' => 'Metodo nao permitido.'], 405);
}
