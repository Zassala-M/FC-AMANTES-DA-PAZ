<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];

// Calcula as estatisticas da equipa ao vivo, a partir de jogos + resultados,
// em vez de depender de uma linha editada manualmente. Assim ficam sempre
// corretas assim que um resultado e registado, editado ou apagado.
// (De momento o sistema so tem uma temporada ativa, por isso o calculo
// cobre todos os jogos "realizados" que tenham resultado associado.)
function calcularEstatisticasAoVivo(PDO $db): array {
    $sql = "SELECT
                COUNT(*) AS jogos_disputados,
                COALESCE(SUM(CASE WHEN team_golos > opp_golos THEN 1 ELSE 0 END), 0) AS vitorias,
                COALESCE(SUM(CASE WHEN team_golos = opp_golos THEN 1 ELSE 0 END), 0) AS empates,
                COALESCE(SUM(CASE WHEN team_golos < opp_golos THEN 1 ELSE 0 END), 0) AS derrotas,
                COALESCE(SUM(team_golos), 0) AS golos_marcados,
                COALESCE(SUM(opp_golos), 0) AS golos_sofridos,
                COALESCE(SUM(CASE WHEN opp_golos = 0 THEN 1 ELSE 0 END), 0) AS clean_sheets
            FROM (
                SELECT
                    CASE WHEN j.casa_fora = 'casa' THEN r.golos_casa ELSE r.golos_fora END AS team_golos,
                    CASE WHEN j.casa_fora = 'casa' THEN r.golos_fora ELSE r.golos_casa END AS opp_golos
                FROM resultados r
                JOIN jogos j ON j.id = r.jogo_id
                WHERE j.estado = 'realizado'
            ) t";
    $stats = $db->query($sql)->fetch();

    // Etiqueta da temporada: usa a mais recente registada anteriormente, se existir.
    $temporada = $db->query('SELECT temporada FROM estatisticas ORDER BY id DESC LIMIT 1')->fetchColumn();

    return [
        'temporada' => $temporada ?: 'Temporada Atual',
        'jogos_disputados' => (int)$stats['jogos_disputados'],
        'vitorias' => (int)$stats['vitorias'],
        'empates' => (int)$stats['empates'],
        'derrotas' => (int)$stats['derrotas'],
        'golos_marcados' => (int)$stats['golos_marcados'],
        'golos_sofridos' => (int)$stats['golos_sofridos'],
        'clean_sheets' => (int)$stats['clean_sheets'],
    ];
}

switch ($method) {

    case 'GET':
        // O calculo cobre sempre a totalidade dos jogos realizados; os
        // parametros id/temporada nao sao usados por nenhuma pagina do site.
        jsonResponse([calcularEstatisticasAoVivo($db)]);
        break;

    case 'POST':
    case 'PUT':
    case 'DELETE':
        // As estatisticas deixaram de poder ser editadas manualmente: sao
        // sempre recalculadas a partir dos resultados registados.
        jsonResponse(['success' => false, 'message' => 'As estatisticas sao calculadas automaticamente e nao podem ser editadas.'], 405);
        break;

    default:
        jsonResponse(['success' => false, 'message' => 'Metodo nao permitido.'], 405);
}
