<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];

// Junta dados do jogo (adversario, data) para facilitar exibicao no publico
const SELECT_BASE = 'SELECT r.*, j.adversario, j.data_hora, j.competicao, j.casa_fora
                      FROM resultados r JOIN jogos j ON j.id = r.jogo_id';

// Anexa a lista de golos (marcador + assistencia) de cada resultado.
// Feito com uma segunda query em PHP (em vez de JSON_ARRAYAGG) para
// funcionar em qualquer versao de MySQL/MariaDB, incluindo hospedagens
// mais antigas (ex: InfinityFree).
function anexarMarcadores(PDO $db, array $resultados): array {
    if (empty($resultados)) return $resultados;

    $ids = array_column($resultados, 'id');
    $placeholders = implode(',', array_fill(0, count($ids), '?'));

    $stmt = $db->prepare("SELECT g.id, g.resultado_id, g.jogador_id, g.assistencia_id,
                                  jm.nome AS jogador_nome, ja.nome AS assistencia_nome
                           FROM resultado_golos g
                           LEFT JOIN jogadores jm ON jm.id = g.jogador_id
                           LEFT JOIN jogadores ja ON ja.id = g.assistencia_id
                           WHERE g.resultado_id IN ($placeholders)
                           ORDER BY g.id ASC");
    $stmt->execute($ids);
    $golos = $stmt->fetchAll();

    $porResultado = [];
    foreach ($golos as $g) {
        $porResultado[$g['resultado_id']][] = [
            'id' => $g['id'],
            'jogador_id' => $g['jogador_id'],
            'jogador_nome' => $g['jogador_nome'],
            'assistencia_id' => $g['assistencia_id'],
            'assistencia_nome' => $g['assistencia_nome'],
        ];
    }

    foreach ($resultados as &$r) {
        $r['marcadores'] = $porResultado[$r['id']] ?? [];
    }
    return $resultados;
}

// Valida e normaliza a lista de golos enviada pelo formulario.
// Devolve a lista pronta a inserir, ou termina o pedido com erro 400.
function validarGolosEventos($eventosRaw, PDO $db, int $jogoId, int $golosCasa, int $golosFora): array {
    $stmt = $db->prepare('SELECT casa_fora FROM jogos WHERE id = ?');
    $stmt->execute([$jogoId]);
    $jogo = $stmt->fetch();
    if (!$jogo) {
        jsonResponse(['success' => false, 'message' => 'Jogo nao encontrado.'], 400);
    }

    $golosEquipa = $jogo['casa_fora'] === 'casa' ? $golosCasa : $golosFora;

    // O campo "marcadores" do modal chega como texto JSON (o modal generico
    // so sabe enviar strings), por isso descodifica-se aqui se necessario.
    if (is_string($eventosRaw)) {
        $eventosRaw = json_decode($eventosRaw, true) ?? [];
    }
    $eventos = is_array($eventosRaw) ? $eventosRaw : [];
    $totalEventos = count($eventos);

    if ($totalEventos !== $golosEquipa) {
        jsonResponse([
            'success' => false,
            'message' => "A soma dos golos atribuidos ({$totalEventos}) nao corresponde aos golos da equipa ({$golosEquipa}).",
        ], 400);
    }

    $idsJogadores = [];
    foreach ($eventos as $ev) {
        if (!empty($ev['jogador_id'])) $idsJogadores[] = (int)$ev['jogador_id'];
        if (!empty($ev['assistencia_id'])) $idsJogadores[] = (int)$ev['assistencia_id'];
    }
    if (!empty($idsJogadores)) {
        $idsJogadores = array_unique($idsJogadores);
        $placeholders = implode(',', array_fill(0, count($idsJogadores), '?'));
        $stmt = $db->prepare("SELECT COUNT(*) FROM jogadores WHERE id IN ($placeholders)");
        $stmt->execute($idsJogadores);
        if ((int)$stmt->fetchColumn() !== count($idsJogadores)) {
            jsonResponse(['success' => false, 'message' => 'Um dos jogadores selecionados nao existe.'], 400);
        }
    }

    $normalizado = [];
    foreach ($eventos as $ev) {
        $jogadorId = !empty($ev['jogador_id']) ? (int)$ev['jogador_id'] : null;
        $assistenciaId = !empty($ev['assistencia_id']) ? (int)$ev['assistencia_id'] : null;

        if ($jogadorId !== null && $assistenciaId !== null && $jogadorId === $assistenciaId) {
            jsonResponse(['success' => false, 'message' => 'Um jogador nao pode assistir o proprio golo.'], 400);
        }

        $normalizado[] = ['jogador_id' => $jogadorId, 'assistencia_id' => $assistenciaId];
    }

    return $normalizado;
}

switch ($method) {

    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $db->prepare(SELECT_BASE . ' WHERE r.id = ?');
            $stmt->execute([$_GET['id']]);
            $resultado = $stmt->fetch();
            if (!$resultado) {
                jsonResponse(['success' => false, 'message' => 'Resultado nao encontrado.'], 404);
            }
            [$resultado] = anexarMarcadores($db, [$resultado]);
            jsonResponse($resultado);
        }
        $stmt = $db->query(SELECT_BASE . ' ORDER BY j.data_hora DESC');
        $resultados = $stmt->fetchAll();
        jsonResponse(anexarMarcadores($db, $resultados));
        break;

    case 'POST':
        requireRole(['super_admin', 'editor']);
        $data = getJsonInput();
        requireFields($data, ['jogo_id', 'golos_casa', 'golos_fora']);

        $eventos = validarGolosEventos(
            $data['golos_eventos'] ?? [],
            $db,
            (int)$data['jogo_id'],
            (int)$data['golos_casa'],
            (int)$data['golos_fora']
        );

        try {
            $db->beginTransaction();

            $stmt = $db->prepare('INSERT INTO resultados (jogo_id, golos_casa, golos_fora, observacoes)
                                   VALUES (?, ?, ?, ?)');
            $stmt->execute([
                $data['jogo_id'],
                $data['golos_casa'],
                $data['golos_fora'],
                $data['observacoes'] ?? null,
            ]);
            $resultadoId = $db->lastInsertId();

            $stmtGolo = $db->prepare('INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id) VALUES (?, ?, ?)');
            foreach ($eventos as $ev) {
                $stmtGolo->execute([$resultadoId, $ev['jogador_id'], $ev['assistencia_id']]);
            }

            // Marca o jogo como realizado
            $db->prepare('UPDATE jogos SET estado = ? WHERE id = ?')->execute(['realizado', $data['jogo_id']]);

            $db->commit();
        } catch (Exception $e) {
            $db->rollBack();
            jsonResponse(['success' => false, 'message' => 'Erro ao guardar o resultado.'], 500);
        }

        jsonResponse(['success' => true, 'id' => $resultadoId], 201);
        break;

    case 'PUT':
        requireRole(['super_admin', 'editor']);
        $data = getJsonInput();
        requireFields($data, ['id']);

        $stmt = $db->prepare('SELECT jogo_id FROM resultados WHERE id = ?');
        $stmt->execute([$data['id']]);
        $existente = $stmt->fetch();
        if (!$existente) {
            jsonResponse(['success' => false, 'message' => 'Resultado nao encontrado.'], 404);
        }
        $jogoId = $data['jogo_id'] ?? $existente['jogo_id'];

        $eventos = validarGolosEventos(
            $data['golos_eventos'] ?? [],
            $db,
            (int)$jogoId,
            (int)$data['golos_casa'],
            (int)$data['golos_fora']
        );

        try {
            $db->beginTransaction();

            $stmt = $db->prepare('UPDATE resultados SET golos_casa=?, golos_fora=?, observacoes=? WHERE id=?');
            $stmt->execute([
                $data['golos_casa'],
                $data['golos_fora'],
                $data['observacoes'] ?? null,
                $data['id'],
            ]);

            $db->prepare('DELETE FROM resultado_golos WHERE resultado_id = ?')->execute([$data['id']]);

            $stmtGolo = $db->prepare('INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id) VALUES (?, ?, ?)');
            foreach ($eventos as $ev) {
                $stmtGolo->execute([$data['id'], $ev['jogador_id'], $ev['assistencia_id']]);
            }

            $db->commit();
        } catch (Exception $e) {
            $db->rollBack();
            jsonResponse(['success' => false, 'message' => 'Erro ao guardar o resultado.'], 500);
        }

        jsonResponse(['success' => true]);
        break;

    case 'DELETE':
        requireRole(['super_admin', 'editor']);
        $data = getJsonInput();
        requireFields($data, ['id']);

        // resultado_golos e apagado automaticamente (ON DELETE CASCADE)
        $stmt = $db->prepare('DELETE FROM resultados WHERE id = ?');
        $stmt->execute([$data['id']]);
        jsonResponse(['success' => true]);
        break;

    default:
        jsonResponse(['success' => false, 'message' => 'Metodo nao permitido.'], 405);
}
