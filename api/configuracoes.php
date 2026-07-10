<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    case 'GET':
        // Devolve tudo como objeto { chave: valor } para ser facil de consumir no JS
        $stmt = $db->query('SELECT chave, valor FROM configuracoes');
        $config = [];
        foreach ($stmt->fetchAll() as $row) {
            $config[$row['chave']] = $row['valor'];
        }
        jsonResponse($config);
        break;

    // Atualiza uma ou mais chaves de uma vez: { "email_contacto": "...", "telefone": "..." }
    case 'PUT':
        requireRole(['super_admin']);
        $data = getJsonInput();

        $stmt = $db->prepare('UPDATE configuracoes SET valor = ? WHERE chave = ?');
        foreach ($data as $chave => $valor) {
            $stmt->execute([$valor, $chave]);
        }
        jsonResponse(['success' => true]);
        break;

    default:
        jsonResponse(['success' => false, 'message' => 'Metodo nao permitido.'], 405);
}
