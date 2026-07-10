<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];

// golos e assistencias deixaram de ser campos manuais: sao sempre calculados
// a partir de resultado_golos, para nunca desalinhar dos resultados reais.
const SELECT_COM_STATS = "SELECT j.*,
        COALESCE(g.total, 0) AS golos,
        COALESCE(a.total, 0) AS assistencias
    FROM jogadores j
    LEFT JOIN (SELECT jogador_id, COUNT(*) AS total FROM resultado_golos WHERE jogador_id IS NOT NULL GROUP BY jogador_id) g
        ON g.jogador_id = j.id
    LEFT JOIN (SELECT assistencia_id, COUNT(*) AS total FROM resultado_golos WHERE assistencia_id IS NOT NULL GROUP BY assistencia_id) a
        ON a.assistencia_id = j.id";

switch ($method) {

    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $db->prepare(SELECT_COM_STATS . ' WHERE j.id = ?');
            $stmt->execute([$_GET['id']]);
            $jogador = $stmt->fetch();
            jsonResponse($jogador ?: ['success' => false, 'message' => 'Jogador nao encontrado.'], $jogador ? 200 : 404);
        }
        $stmt = $db->query(SELECT_COM_STATS . ' WHERE j.ativo = 1 ORDER BY j.numero ASC');
        jsonResponse($stmt->fetchAll());
        break;

    case 'POST':
        requireRole(['super_admin', 'editor']);
        $data = getJsonInput();
        requireFields($data, ['nome', 'numero', 'posicao']);

        $stmt = $db->prepare('INSERT INTO jogadores (nome, nome_completo, numero, posicao, nacionalidade, data_nascimento, foto, bio)
                               VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
        $stmt->execute([
            $data['nome'],
            $data['nome_completo'] ?? null,
            $data['numero'],
            $data['posicao'],
            $data['nacionalidade'] ?? null,
            $data['data_nascimento'] ?? null,
            $data['foto'] ?? null,
            $data['bio'] ?? null,
        ]);
        jsonResponse(['success' => true, 'id' => $db->lastInsertId()], 201);
        break;

    case 'PUT':
        requireRole(['super_admin', 'editor']);
        $data = getJsonInput();
        requireFields($data, ['id']);

        // golos/assistencias nao fazem parte do UPDATE: sao sempre calculados no GET.
        $stmt = $db->prepare('UPDATE jogadores SET nome=?, nome_completo=?, numero=?, posicao=?, nacionalidade=?, data_nascimento=?, foto=?, bio=?, ativo=?
                               WHERE id=?');
        $stmt->execute([
            $data['nome'],
            $data['nome_completo'] ?? null,
            $data['numero'],
            $data['posicao'],
            $data['nacionalidade'] ?? null,
            $data['data_nascimento'] ?? null,
            $data['foto'] ?? null,
            $data['bio'] ?? null,
            $data['ativo'] ?? 1,
            $data['id'],
        ]);
        jsonResponse(['success' => true]);
        break;

    case 'DELETE':
        requireRole(['super_admin', 'editor']);
        $data = getJsonInput();
        requireFields($data, ['id']);

        $stmt = $db->prepare('DELETE FROM jogadores WHERE id = ?');
        $stmt->execute([$data['id']]);
        jsonResponse(['success' => true]);
        break;

    default:
        jsonResponse(['success' => false, 'message' => 'Metodo nao permitido.'], 405);
}
