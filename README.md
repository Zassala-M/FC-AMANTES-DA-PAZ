# FC Amantes da Paz — Site Oficial

Site oficial do **FC Amantes da Paz**, com área pública de divulgação do clube e um painel de administração completo para gerir jogadores, jogos, resultados e estatísticas.

## Sobre o projeto

Este projeto nasceu da vontade de dar ao **FC Amantes da Paz** um espaço próprio na internet — um sítio onde qualquer pessoa (adeptos, adversários, familiares dos jogadores) possa consultar o plantel, o calendário de jogos, os resultados e as estatísticas do clube, sem depender de redes sociais ou de informação espalhada.

Foi desenvolvido por mim, que sou membro do clube, como projeto pessoal para praticar programação web (PHP, MySQL, HTML, CSS e JavaScript) e, ao mesmo tempo, contribuir de forma útil para a divulgação e organização do FC Amantes da Paz.

## Funcionalidades

### Área pública
- Página inicial com apresentação do clube e destaques
- Plantel de jogadores (fotos, números, posições, golos e assistências)
- Calendário de jogos (agendados e realizados)
- Resultados dos jogos, com marcadores dos golos por partida
- Estatísticas do clube (jogos disputados, vitórias, empates, derrotas, golos marcados/sofridos) e artilheiros — calculadas automaticamente a partir dos jogos e resultados
- Galeria de fotos
- Prémios e conquistas do clube
- Página "Sobre" e contactos

### Painel de administração
- Autenticação com controlo de acesso por perfil (super admin / editor)
- Gestão de jogadores (adicionar, editar, foto, estado ativo/inativo)
- Gestão de jogos (agendamento, adversário, casa/fora, competição)
- Registo de resultados: ao gravar um resultado, o jogo é automaticamente marcado como "Realizado" e é possível atribuir os golos aos jogadores que marcaram (incluindo autogolos), com validação para garantir que a soma bate certo com o resultado
- Gestão da galeria de fotos e dos prémios do clube
- Estatísticas e dados do dashboard sempre atualizados em tempo real, sem necessidade de introdução manual

## Tecnologias utilizadas

- **Backend:** PHP + MySQL (PDO)
- **Frontend:** HTML, CSS e JavaScript puro (sem frameworks)
- **Arquitetura:** API REST simples (`/api`) consumida pelo frontend público e pelo painel de administração

## Estrutura do projeto

```
├── admin/          Páginas do painel de administração
├── api/            Endpoints da API (jogadores, jogos, resultados, estatísticas, etc.)
├── config/         Configuração da base de dados
├── css/            Estilos
├── includes/       Funções auxiliares e autenticação
├── js/             Lógica do frontend (público e admin)
├── sql/            Esquema da base de dados e migrações
└── *.html          Páginas públicas do site
```

## Instalação

1. Cria a base de dados e corre `sql/schema.sql`.
2. Ajusta as credenciais em `config/db.php`.
3. Coloca o projeto num servidor com PHP e MySQL (ex: XAMPP, InfinityFree).
4. Acede a `login.html` para entrares no painel de administração.

## Autor

**Zassala Mário Domingos Bunga**
Desenvolvedor e membro do FC Amantes da Paz

Projeto desenvolvido para praticar e aprofundar competências de desenvolvimento web, e para ajudar na divulgação do clube — dando a todos os adeptos e interessados um acesso fácil e centralizado à informação do FC Amantes da Paz.