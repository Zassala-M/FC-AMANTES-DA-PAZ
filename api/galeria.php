<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    case 'GET':
        if (isset($_GET['categoria'])) {
            $stmt = $db->prepare('SELECT * FROM galeria WHERE categoria = ? ORDER BY criado_em DESC');
            $stmt->execute([$_GET['categoria']]);
            jsonResponse($stmt->fetchAll());
        }
        $stmt = $db->query('SELECT * FROM galeria ORDER BY criado_em DESC');
        jsonResponse($stmt->fetchAll());
        break;

    case 'POST':
        requireRole(['super_admin', 'editor']);
        $data = getJsonInput();
        requireFields($data, ['imagem']);

        $stmt = $db->prepare('INSERT INTO galeria (imagem, legenda, categoria) VALUES (?, ?, ?)');
        $stmt->execute([
            $data['imagem'],
            $data['legenda'] ?? null,
            $data['categoria'] ?? null,
        ]);
        jsonResponse(['success' => true, 'id' => $db->lastInsertId()], 201);
        break;

    case 'PUT':
        requireRole(['super_admin', 'editor']);
        $data = getJsonInput();
        requireFields($data, ['id', 'imagem']);

        $stmt = $db->prepare('UPDATE galeria SET imagem=?, legenda=?, categoria=? WHERE id=?');
        $stmt->execute([
            $data['imagem'],
            $data['legenda'] ?? null,
            $data['categoria'] ?? null,
            $data['id'],
        ]);
        jsonResponse(['success' => true]);
        break;

    case 'DELETE':
        requireRole(['super_admin', 'editor']);
        $data = getJsonInput();
        requireFields($data, ['id']);

        $stmt = $db->prepare('DELETE FROM galeria WHERE id = ?');
        $stmt->execute([$data['id']]);
        jsonResponse(['success' => true]);
        break;

    default:
        jsonResponse(['success' => false, 'message' => 'Metodo nao permitido.'], 405);
}
