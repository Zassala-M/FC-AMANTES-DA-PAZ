-- =========================================================
-- FC AMANTES DA PAZ — Schema da Base de Dados
-- =========================================================

CREATE DATABASE IF NOT EXISTS fcap_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE fcap_db;

-- ---------------------------------------------------------
-- Utilizadores do painel admin (com nível de acesso)
-- ---------------------------------------------------------
CREATE TABLE utilizadores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('super_admin', 'editor') NOT NULL DEFAULT 'editor',
    ativo TINYINT(1) NOT NULL DEFAULT 1,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------
-- Jogadores
-- ---------------------------------------------------------
CREATE TABLE jogadores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    nome_completo VARCHAR(150),
    numero INT NOT NULL,
    posicao VARCHAR(50) NOT NULL,
    nacionalidade VARCHAR(60),
    data_nascimento DATE,
    foto VARCHAR(255),
    bio TEXT,
    golos INT NOT NULL DEFAULT 0,
    assistencias INT NOT NULL DEFAULT 0,
    ativo TINYINT(1) NOT NULL DEFAULT 1,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------
-- Jogos (agenda / calendário)
-- ---------------------------------------------------------
CREATE TABLE jogos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    adversario VARCHAR(100) NOT NULL,
    data_hora DATETIME NOT NULL,
    local_jogo VARCHAR(150),
    casa_fora ENUM('casa', 'fora') NOT NULL DEFAULT 'casa',
    competicao VARCHAR(100),
    estado ENUM('agendado', 'realizado', 'adiado', 'cancelado') NOT NULL DEFAULT 'agendado',
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------
-- Resultados (ligados a um jogo)
-- ---------------------------------------------------------
CREATE TABLE resultados (
    id INT AUTO_INCREMENT PRIMARY KEY,
    jogo_id INT NOT NULL,
    golos_casa INT NOT NULL DEFAULT 0,
    golos_fora INT NOT NULL DEFAULT 0,
    observacoes VARCHAR(255),
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (jogo_id) REFERENCES jogos(id) ON DELETE CASCADE
);

-- ---------------------------------------------------------
-- Golos marcados (um registo por golo, ligado a um resultado)
-- Substitui o antigo campo livre "MVP" nas observações.
-- jogador_id = NULL  -> golo sem marcador do plantel (autogolo do adversário)
-- assistencia_id = NULL -> golo sem assistência registada
-- ---------------------------------------------------------
CREATE TABLE resultado_golos (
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
-- Estatísticas (por temporada)
-- ---------------------------------------------------------
CREATE TABLE estatisticas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    temporada VARCHAR(20) NOT NULL,
    jogos_disputados INT NOT NULL DEFAULT 0,
    vitorias INT NOT NULL DEFAULT 0,
    empates INT NOT NULL DEFAULT 0,
    derrotas INT NOT NULL DEFAULT 0,
    golos_marcados INT NOT NULL DEFAULT 0,
    golos_sofridos INT NOT NULL DEFAULT 0,
    clean_sheets INT NOT NULL DEFAULT 0,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------
-- Prémios / conquistas
-- ---------------------------------------------------------
CREATE TABLE premios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    ano YEAR NOT NULL,
    descricao TEXT,
    imagem VARCHAR(255),
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------
-- Galeria de fotos
-- ---------------------------------------------------------
CREATE TABLE galeria (
    id INT AUTO_INCREMENT PRIMARY KEY,
    imagem VARCHAR(255) NOT NULL,
    legenda VARCHAR(200),
    categoria VARCHAR(80),
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------
-- Mensagens do formulário de contacto
-- ---------------------------------------------------------
CREATE TABLE mensagens_contacto (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    assunto VARCHAR(150),
    mensagem TEXT NOT NULL,
    lida TINYINT(1) NOT NULL DEFAULT 0,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------
-- Configurações gerais do site (chave/valor)
-- Logo, contactos, redes sociais, nome do clube
-- ---------------------------------------------------------
CREATE TABLE configuracoes (
    chave VARCHAR(60) PRIMARY KEY,
    valor TEXT
);

-- ---------------------------------------------------------
-- Sobre o clube (história e missão) — registo único
-- ---------------------------------------------------------
CREATE TABLE sobre_clube (
    id INT AUTO_INCREMENT PRIMARY KEY,
    missao TEXT,
    historia TEXT,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------
-- Fundadores do clube (tabela própria, ordenável)
-- ---------------------------------------------------------
CREATE TABLE fundadores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    ordem INT NOT NULL DEFAULT 0
);


-- =========================================================
-- DADOS INICIAIS
-- =========================================================

-- Utilizador super_admin inicial
-- Password: "Admin@123" (TROCAR depois do primeiro login!)
INSERT INTO utilizadores (nome, email, password_hash, role) VALUES
('Administrador', 'admin@fcamantesdapaz.ao', '$2b$10$IuxGo2IkWH9yLygWS9GotedtwqlvNjBCyno76.VWros4P9d3a5Yqe', 'super_admin'),
('Editor Geral', 'editor@fcamantesdapaz.ao', '$2b$10$IuxGo2IkWH9yLygWS9GotedtwqlvNjBCyno76.VWros4P9d3a5Yqe', 'editor');

-- Configurações gerais
INSERT INTO configuracoes (chave, valor) VALUES
('nome_clube', 'FC Amantes da Paz'),
('logo', '/logo.JPG'),
('email_contacto', 'geral@fcamantesdapaz.ao'),
('telefone', '+244 930 379 846'),
('whatsapp', '244930379846'),
('endereco', 'Quintalão da Tura, Capolo 2, Luanda'),
('facebook', 'https://facebook.com/fcamantesdapaz'),
('instagram', 'https://instagram.com/fcamantesdapaz');

-- Sobre o clube
INSERT INTO sobre_clube (missao, historia) VALUES
('Promover o desporto, a união e os valores de paz e fraternidade na comunidade de Capolo 2, formando atletas dentro e fora de campo.',
 'O FC Amantes da Paz nasceu em Capolo 2, Luanda, a partir de um grupo de amigos que se reunia para jogar futebol aos fins de semana no Quintalão da Tura. Com o tempo, o que começou como um convívio informal transformou-se num clube organizado, com equipa, treinos regulares e presença em torneios amadores da zona. O clube mantém viva a ideia original: usar o futebol como ponte para a união e a paz na comunidade.');

-- Fundadores
INSERT INTO fundadores (nome, ordem) VALUES
('Hamilton Figueira', 1),
('João Terêncio', 2),
('Sr. Segunda', 3),
('Matross', 4);

-- Jogadores (nomes reais do plantel)
INSERT INTO jogadores (nome, nome_completo, numero, posicao, nacionalidade, data_nascimento, foto, bio, golos, assistencias) VALUES
('Kiki', 'Hamilton Figueira', 5, 'Defesa Central', 'Angolana', NULL, NULL, 'Capitão e um dos fundadores do clube.', 0, 0),
('Zemura', 'José Muandumba', 1, 'Guarda-Redes', 'Angolana', NULL, NULL, 'Guarda-redes titular, conhecido pela assiduidade.', 0, 0),
('Terêncio', 'João Terêncio', 8, 'Médio', 'Angolana', NULL, NULL, 'Um dos fundadores do clube.', 0, 0),
('Sr. Segunda', 'Segunda António', 6, 'Defesa Lateral', 'Angolana', NULL, NULL, 'Um dos fundadores do clube.', 0, 0),
('Abelmo', 'Abelmo', 2, 'A definir', 'Angolana', NULL, NULL, NULL, 3, 0),
('Matross', 'Matross', 3, 'A definir', 'Angolana', NULL, NULL, 'Um dos fundadores do clube.', 3, 0),
('Madruga', 'Madruga', 4, 'A definir', 'Angolana', NULL, NULL, NULL, 2, 0),
('Messi', 'Messi', 7, 'A definir', 'Angolana', NULL, NULL, 'Melhor marcador da temporada.', 7, 0),
('Doch', 'Doch', 9, 'A definir', 'Angolana', NULL, NULL, NULL, 2, 0),
('Albano', 'Albano', 10, 'A definir', 'Angolana', NULL, NULL, NULL, 4, 0),
('Miro', 'Miro', 11, 'A definir', 'Angolana', NULL, NULL, NULL, 3, 0),
('Manucho', 'Manucho', 12, 'A definir', 'Angolana', NULL, NULL, NULL, 1, 0),
('Mbala Nzola', 'Mbala Nzola', 13, 'A definir', 'Angolana', NULL, NULL, NULL, 2, 0),
('Tchutchu', 'Tchutchu', 14, 'A definir', 'Angolana', NULL, NULL, NULL, 1, 0),
('Kali Arcanjo', 'Kali Arcanjo', 15, 'A definir', 'Angolana', NULL, NULL, NULL, 1, 0);

-- Jogos (24 jogos reais da temporada 2025/2026, todos ja realizados)
-- Datas estimadas (domingos semanais) - ajusta no admin se souberes as datas exatas
INSERT INTO jogos (adversario, data_hora, local_jogo, casa_fora, competicao, estado) VALUES
('VG', '2026-01-11 09:00:00', 'Quintalão da Tura - Capolo 2', 'casa', 'Liga Amadora de Capolo 2', 'realizado'),
('Abelmo FC', '2026-01-18 09:00:00', 'Quintalão da Tura - Capolo 2', 'casa', 'Liga Amadora de Capolo 2', 'realizado'),
('DG', '2026-01-25 09:00:00', 'Quintalão da Tura - Capolo 2', 'casa', 'Liga Amadora de Capolo 2', 'realizado'),
('Bipola', '2026-02-01 09:00:00', 'Quintalão da Tura - Capolo 2', 'fora', 'Liga Amadora de Capolo 2', 'realizado'),
('Azuis', '2026-02-08 09:00:00', 'Quintalão da Tura - Capolo 2', 'casa', 'Liga Amadora de Capolo 2', 'realizado'),
('T90', '2026-02-15 09:00:00', 'Quintalão da Tura - Capolo 2', 'casa', 'Liga Amadora de Capolo 2', 'realizado'),
('UTC', '2026-02-22 09:00:00', 'Quintalão da Tura - Capolo 2', 'fora', 'Liga Amadora de Capolo 2', 'realizado'),
('Barcelona', '2026-03-01 09:00:00', 'Quintalão da Tura - Capolo 2', 'casa', 'Liga Amadora de Capolo 2', 'realizado'),
('Bill Center', '2026-03-08 09:00:00', 'Quintalão da Tura - Capolo 2', 'casa', 'Liga Amadora de Capolo 2', 'realizado'),
('Team Futsal', '2026-03-15 09:00:00', 'Quintalão da Tura - Capolo 2', 'fora', 'Liga Amadora de Capolo 2', 'realizado'),
('Team Mbayuda', '2026-03-22 09:00:00', 'Quintalão da Tura - Capolo 2', 'casa', 'Liga Amadora de Capolo 2', 'realizado'),
('Bipola FC', '2026-03-29 09:00:00', 'Quintalão da Tura - Capolo 2', 'casa', 'Liga Amadora de Capolo 2', 'realizado'),
('Team Eco Campo', '2026-04-05 09:00:00', 'Quintalão da Tura - Capolo 2', 'fora', 'Liga Amadora de Capolo 2', 'realizado'),
('Misto do Benfica', '2026-04-12 09:00:00', 'Quintalão da Tura - Capolo 2', 'casa', 'Liga Amadora de Capolo 2', 'realizado'),
('Builde Center', '2026-04-19 09:00:00', 'Quintalão da Tura - Capolo 2', 'casa', 'Liga Amadora de Capolo 2', 'realizado'),
('Team do Kiala', '2026-04-26 09:00:00', 'Quintalão da Tura - Capolo 2', 'casa', 'Liga Amadora de Capolo 2', 'realizado'),
('FC Santa', '2026-05-03 09:00:00', 'Quintalão da Tura - Capolo 2', 'fora', 'Liga Amadora de Capolo 2', 'realizado'),
('Team do Ivo (Amigos do Matross)', '2026-05-10 09:00:00', 'Quintalão da Tura - Capolo 2', 'casa', 'Liga Amadora de Capolo 2', 'realizado'),
('FC Good Vibe', '2026-05-17 09:00:00', 'Quintalão da Tura - Capolo 2', 'casa', 'Liga Amadora de Capolo 2', 'realizado'),
('FC Kabango', '2026-05-24 09:00:00', 'Quintalão da Tura - Capolo 2', 'casa', 'Liga Amadora de Capolo 2', 'realizado'),
('Barcelona do Camama', '2026-05-31 09:00:00', 'Quintalão da Tura - Capolo 2', 'fora', 'Liga Amadora de Capolo 2', 'realizado'),
('FC São Paulo', '2026-06-14 09:00:00', 'Quintalão da Tura - Capolo 2', 'casa', 'Liga Amadora de Capolo 2', 'realizado'),
('Chelsea do Camama', '2026-06-21 09:00:00', 'Quintalão da Tura - Capolo 2', 'casa', 'Liga Amadora de Capolo 2', 'realizado'),
('Pedrinhas FC', '2026-06-28 09:00:00', 'Quintalão da Tura - Capolo 2', 'casa', 'Liga Amadora de Capolo 2', 'realizado');

-- Resultados (jogo_id corresponde a ordem de insercao acima: 1 a 24)
INSERT INTO resultados (jogo_id, golos_casa, golos_fora, observacoes) VALUES
(1, 0, 0, NULL),
(2, 1, 0, 'Abelmo'),
(3, 2, 2, 'Matross e Madruga'),
(4, 1, 0, NULL),
(5, 5, 0, 'Messi e Doch 2x e Abelmo e Albano'),
(6, 0, 0, NULL),
(7, 1, 2, 'Miro 2x'),
(8, 0, 1, NULL),
(9, 2, 2, 'Autogolo e Albano'),
(10, 8, 7, NULL),
(11, 1, 0, 'Miro'),
(12, 0, 0, NULL),
(13, 4, 2, 'Albano e Manucho'),
(14, 0, 2, NULL),
(15, 2, 0, 'Messi e Abelmo'),
(16, 0, 0, NULL),
(17, 1, 4, 'Matross e Messi e Albano e Madruga'),
(18, 0, 0, NULL),
(19, 1, 0, 'Messi'),
(20, 3, 2, 'Messi 2x e Mbala Nzola'),
(21, 0, 2, 'Matross e Mbala Nzola'),
(22, 1, 0, 'Messi'),
(23, 1, 0, 'Tchutchu'),
(24, 1, 0, 'Kali Arcanjo');

-- Marcadores dos golos (migração best-effort a partir das antigas observações
-- em texto livre). Assume que jogadores foram inseridos com os ids 1-15 e que
-- os jogos/resultados acima foram inseridos pela ordem 1-24 (instalação nova).
-- NOTA: o resultado do jogo 10 (Team Futsal, 8-7) não tinha observações no
-- texto original, por isso os 7 golos da equipa nesse jogo ficam por atribuir
-- — completa esse jogo manualmente no painel de Resultados.
INSERT INTO resultado_golos (resultado_id, jogador_id, assistencia_id) VALUES
(2,  (SELECT id FROM jogadores WHERE nome='Abelmo'), NULL),
(3,  (SELECT id FROM jogadores WHERE nome='Matross'), NULL),
(3,  (SELECT id FROM jogadores WHERE nome='Madruga'), NULL),
(5,  (SELECT id FROM jogadores WHERE nome='Messi'), NULL),
(5,  (SELECT id FROM jogadores WHERE nome='Doch'), NULL),
(5,  (SELECT id FROM jogadores WHERE nome='Doch'), NULL),
(5,  (SELECT id FROM jogadores WHERE nome='Abelmo'), NULL),
(5,  (SELECT id FROM jogadores WHERE nome='Albano'), NULL),
(7,  (SELECT id FROM jogadores WHERE nome='Miro'), NULL),
(7,  (SELECT id FROM jogadores WHERE nome='Miro'), NULL),
(9,  NULL, NULL),
(9,  (SELECT id FROM jogadores WHERE nome='Albano'), NULL),
(11, (SELECT id FROM jogadores WHERE nome='Miro'), NULL),
(13, (SELECT id FROM jogadores WHERE nome='Albano'), NULL),
(13, (SELECT id FROM jogadores WHERE nome='Manucho'), NULL),
(15, (SELECT id FROM jogadores WHERE nome='Messi'), NULL),
(15, (SELECT id FROM jogadores WHERE nome='Abelmo'), NULL),
(17, (SELECT id FROM jogadores WHERE nome='Matross'), NULL),
(17, (SELECT id FROM jogadores WHERE nome='Messi'), NULL),
(17, (SELECT id FROM jogadores WHERE nome='Albano'), NULL),
(17, (SELECT id FROM jogadores WHERE nome='Madruga'), NULL),
(19, (SELECT id FROM jogadores WHERE nome='Messi'), NULL),
(20, (SELECT id FROM jogadores WHERE nome='Messi'), NULL),
(20, (SELECT id FROM jogadores WHERE nome='Messi'), NULL),
(20, (SELECT id FROM jogadores WHERE nome='Mbala Nzola'), NULL),
(21, (SELECT id FROM jogadores WHERE nome='Matross'), NULL),
(21, (SELECT id FROM jogadores WHERE nome='Mbala Nzola'), NULL),
(22, (SELECT id FROM jogadores WHERE nome='Messi'), NULL),
(23, (SELECT id FROM jogadores WHERE nome='Tchutchu'), NULL),
(24, (SELECT id FROM jogadores WHERE nome='Kali Arcanjo'), NULL);

-- Estatísticas reais da temporada (calculadas a partir dos 24 jogos: 12V-7E-5D)
INSERT INTO estatisticas (temporada, jogos_disputados, vitorias, empates, derrotas, golos_marcados, golos_sofridos, clean_sheets) VALUES
('2025/2026', 24, 12, 7, 5, 37, 24, 14);

-- Prémios
INSERT INTO premios (titulo, ano, descricao, imagem) VALUES
('Melhor Marcador da Temporada', 2026, 'Messi, artilheiro da equipa com 7 golos na temporada 2025/2026.', NULL),
('Maior Assiduidade', 2025, 'Zemura, 100% de presenças nos jogos da temporada.', NULL);

-- Galeria (exemplos — substituir pelas fotos reais no admin)
INSERT INTO galeria (imagem, legenda, categoria) VALUES
('/placeholder.svg', 'Treino semanal no Quintalão da Tura', 'Jogos'),
('/placeholder.svg', 'Confraternização de fim de temporada 2025', 'Confraternizacoes'),
('/placeholder.svg', 'Jogo amistoso contra o Bipolar FC', 'Jogos');
