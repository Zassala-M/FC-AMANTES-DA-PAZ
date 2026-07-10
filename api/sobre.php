<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    case 'GET':
        $sobre = $db->query('SELECT missao, historia FROM sobre_clube ORDER BY id DESC LIMIT 1')->fetch();
        $fundadores = $db->query('SELECT id, nome FROM fundadores ORDER BY ordem ASC')->fetchAll();

        jsonResponse([
            'missao' => $sobre['missao'] ?? '',
            'historia' => $sobre['historia'] ?? '',
            'fundadores' => $fundadores,
        ]);
        break;

    // Atualiza missao/historia (registo unico) e substitui a lista de fundadores
    case 'PUT':
        requireRole(['super_admin']);
        $data = getJsonInput();

        $existe = $db->query('SELECT id FROM sobre_clube ORDER BY id DESC LIMIT 1')->fetch();

        if ($existe) {
            $stmt = $db->prepare('UPDATE sobre_clube SET missao = ?, historia = ? WHERE id = ?');
            $stmt->execute([$data['missao'] ?? '', $data['historia'] ?? '', $existe['id']]);
        } else {
            $stmt = $db->prepare('INSERT INTO sobre_clube (missao, historia) VALUES (?, ?)');
            $stmt->execute([$data['missao'] ?? '', $data['historia'] ?? '']);
        }

        if (isset($data['fundadores']) && is_array($data['fundadores'])) {
            $db->exec('DELETE FROM fundadores');
            $stmt = $db->prepare('INSERT INTO fundadores (nome, ordem) VALUES (?, ?)');
            foreach ($data['fundadores'] as $i => $nome) {
                $nome = trim($nome);
                if ($nome !== '') {
                    $stmt->execute([$nome, $i + 1]);
                }
            }
        }

        jsonResponse(['success' => true]);
        break;

    default:
        jsonResponse(['success' => false, 'message' => 'Metodo nao permitido.'], 405);
}
