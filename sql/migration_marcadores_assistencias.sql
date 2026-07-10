-- =========================================================
-- MIGRAÇÃO: marcadores de golos + assistências
-- Corre este script UMA VEZ na base de dados já existente
-- (não mexe em nenhuma tabela nem dado atual, só acrescenta).
-- =========================================================

USE fcap_db;

-- ---------------------------------------------------------
-- 1) Nova tabela de golos (um registo por golo)
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS resultado_golos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    resultado_id INT NOT NULL,
    jogador_id INT NULL,
    assistencia_id INT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resultado_id) REFERENCES resultados(id) ON DELETE CASCADE,
    FOREIGN KEY (jogador_id) REFERENCES jogadores(id) ON DELETE SET NULL,
    FOREIGN KEY (assistencia_id) REFERENCES jogadores(id) ON DELETE SET NULL
);
CREATE INDEX idx_resultado_golos_resultado ON resultado_golos(resultado_id);
CREATE INDEX idx_resultado_golos_jogador ON resultado_golos(jogador_id);
CREATE INDEX idx_resultado_golos_assistencia ON resultado_golos(assistencia_id);

-- ---------------------------------------------------------
-- 2) Migração best-effort dos golos já existentes, lidos a
-- partir do texto livre que estava em "observacoes".
-- Localiza o resultado pelo jogo (adversário + data), não
-- pelo id, para funcionar mesmo que os ids reais sejam
-- diferentes dos da instalação original.
--
-- IMPORTANTE: o jogo "Team Futsal" (15/03/2026, resultado 7-8
-- fora) não tinha observações no texto original, por isso os
-- golos da equipa nesse jogo NÃO são migrados aqui — completa-os
-- manualmente no painel de Resultados depois de correr este script.
-- Se algum destes jogos já tiver sido editado/apagado no teu
-- painel, a respetiva linha simplesmente não insere nada.
-- ---------------------------------------------------------

INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Abelmo'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='Abelmo FC' AND j.data_hora='2026-01-18 09:00:00';

INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Matross'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='DG' AND j.data_hora='2026-01-25 09:00:00';
INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Madruga'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='DG' AND j.data_hora='2026-01-25 09:00:00';

INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Messi'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='Azuis' AND j.data_hora='2026-02-08 09:00:00';
INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Doch'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='Azuis' AND j.data_hora='2026-02-08 09:00:00';
INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Doch'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='Azuis' AND j.data_hora='2026-02-08 09:00:00';
INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Abelmo'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='Azuis' AND j.data_hora='2026-02-08 09:00:00';
INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Albano'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='Azuis' AND j.data_hora='2026-02-08 09:00:00';

INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Miro'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='UTC' AND j.data_hora='2026-02-22 09:00:00';
INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Miro'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='UTC' AND j.data_hora='2026-02-22 09:00:00';

INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, NULL, NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='Bill Center' AND j.data_hora='2026-03-08 09:00:00';
INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Albano'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='Bill Center' AND j.data_hora='2026-03-08 09:00:00';

INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Miro'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='Team Mbayuda' AND j.data_hora='2026-03-22 09:00:00';

INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Albano'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='Team Eco Campo' AND j.data_hora='2026-04-05 09:00:00';
INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Manucho'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='Team Eco Campo' AND j.data_hora='2026-04-05 09:00:00';

INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Messi'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='Builde Center' AND j.data_hora='2026-04-19 09:00:00';
INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Abelmo'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='Builde Center' AND j.data_hora='2026-04-19 09:00:00';

INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Matross'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='FC Santa' AND j.data_hora='2026-05-03 09:00:00';
INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Messi'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='FC Santa' AND j.data_hora='2026-05-03 09:00:00';
INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Albano'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='FC Santa' AND j.data_hora='2026-05-03 09:00:00';
INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Madruga'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='FC Santa' AND j.data_hora='2026-05-03 09:00:00';

INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Messi'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='FC Good Vibe' AND j.data_hora='2026-05-17 09:00:00';

INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Messi'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='FC Kabango' AND j.data_hora='2026-05-24 09:00:00';
INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Messi'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='FC Kabango' AND j.data_hora='2026-05-24 09:00:00';
INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Mbala Nzola'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='FC Kabango' AND j.data_hora='2026-05-24 09:00:00';

INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Matross'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='Barcelona do Camama' AND j.data_hora='2026-05-31 09:00:00';
INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Mbala Nzola'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='Barcelona do Camama' AND j.data_hora='2026-05-31 09:00:00';

INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Messi'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='FC São Paulo' AND j.data_hora='2026-06-14 09:00:00';

INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Tchutchu'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='Chelsea do Camama' AND j.data_hora='2026-06-21 09:00:00';

INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id)
SELECT r.id, (SELECT id FROM jogadores WHERE nome='Kali Arcanjo'), NULL
FROM resultados r JOIN jogos j ON j.id=r.jogo_id
WHERE j.adversario='Pedrinhas FC' AND j.data_hora='2026-06-28 09:00:00';

-- Fim da migração.
-- Depois de correr este script, confere no painel Admin > Resultados
-- se o jogo "Team Futsal" (15/03/2026) precisa de ser completado
-- manualmente (7 golos da equipa sem marcador atribuído).
