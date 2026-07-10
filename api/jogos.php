<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $db->prepare('SELECT * FROM jogos WHERE id = ?');
            $stmt->execute([$_GET['id']]);
            $jogo = $stmt->fetch();
            jsonResponse($jogo ?: ['success' => false, 'message' => 'Jogo nao encontrado.'], $jogo ? 200 : 404);
        }
        $stmt = $db->query('SELECT * FROM jogos ORDER BY data_hora ASC');
        jsonResponse($stmt->fetchAll());
        break;

    case 'POST':
        requireRole(['super_admin', 'editor']);
        $data = getJsonInput();
        requireFields($data, ['adversario', 'data_hora', 'casa_fora']);

        $stmt = $db->prepare('INSERT INTO jogos (adversario, data_hora, local_jogo, casa_fora, competicao, estado)
                               VALUES (?, ?, ?, ?, ?, ?)');
        $stmt->execute([
            $data['adversario'],
            $data['data_hora'],
            $data['local_jogo'] ?? null,
            $data['casa_fora'],
            $data['competicao'] ?? null,
            $data['estado'] ?? 'agendado',
        ]);
        jsonResponse(['success' => true, 'id' => $db->lastInsertId()], 201);
        break;

    case 'PUT':
        requireRole(['super_admin', 'editor']);
        $data = getJsonInput();
        requireFields($data, ['id']);

        $stmt = $db->prepare('UPDATE jogos SET adversario=?, data_hora=?, local_jogo=?, casa_fora=?, competicao=?, estado=?
                               WHERE id=?');
        $stmt->execute([
            $data['adversario'],
            $data['data_hora'],
            $data['local_jogo'] ?? null,
            $data['casa_fora'],
            $data['competicao'] ?? null,
            $data['estado'] ?? 'agendado',
            $data['id'],
        ]);
        jsonResponse(['success' => true]);
        break;

    case 'DELETE':
        requireRole(['super_admin', 'editor']);
        $data = getJsonInput();
        requireFields($data, ['id']);

        $stmt = $db->prepare('DELETE FROM jogos WHERE id = ?');
        $stmt->execute([$data['id']]);
        jsonResponse(['success' => true]);
        break;

    default:
        jsonResponse(['success' => false, 'message' => 'Metodo nao permitido.'], 405);
}
