const CAMPOS_JOGADOR = [
    { name: 'nome', label: 'Nome (curto)', type: 'text', required: true },
    { name: 'nome_completo', label: 'Nome completo', type: 'text' },
    { name: 'numero', label: 'Número', type: 'number', required: true },
    { name: 'posicao', label: 'Posição', type: 'text', required: true },
    { name: 'nacionalidade', label: 'Nacionalidade', type: 'text' },
    { name: 'data_nascimento', label: 'Data de nascimento', type: 'date' },
    { name: 'foto', label: 'Foto do jogador', type: 'image', pasta: 'jogadores' },
    { name: 'bio', label: 'Bio', type: 'textarea' },
    // Golos e assistências não são editáveis aqui: são calculados
    // automaticamente a partir dos marcadores registados em Resultados.
];

async function carregarJogadoresAdmin() {
    const grid = document.getElementById('jogadores-admin-grid');

    try {
        const response = await fetch('../api/jogadores.php');
        const jogadores = await response.json();

        if (!Array.isArray(jogadores) || jogadores.length === 0) {
            grid.innerHTML = '<p class="admin-empty">Nenhum jogador registado.</p>';
            return;
        }

        grid.innerHTML = jogadores.map(criarCardAdminJogador).join('');
        ligarBotoesAcao(jogadores);

    } catch (err) {
        grid.innerHTML = '<p class="admin-empty">Erro ao carregar jogadores.</p>';
    }
}

function criarCardAdminJogador(j) {
    return `
        <div class="match-card">
            <div class="flex items-start gap-4">
                <img src="${j.foto || '../placeholder.svg'}" alt="${j.nome}" class="w-16 h-16 rounded-lg object-cover">
                <div class="flex-1">
                    <h3 class="font-display text-primary">${j.nome}</h3>
                    <p class="text-sm text-muted-foreground">${j.nome_completo || ''}</p>
                    <p class="text-sm text-muted-foreground">#${j.numero} • ${j.posicao}</p>
                    <p class="text-xs text-muted-foreground mt-1">${j.golos}G • ${j.assistencias}A</p>
                </div>
                <div class="flex gap-1">
                    <button class="admin-btn" style="flex:none;padding:8px;" data-editar="${j.id}">✏️</button>
                    <button class="admin-btn" style="flex:none;padding:8px;" data-eliminar="${j.id}">🗑️</button>
                </div>
            </div>
        </div>
    `;
}

function ligarBotoesAcao(jogadores) {
    document.querySelectorAll('[data-editar]').forEach(btn => {
        btn.addEventListener('click', () => {
            const jogador = jogadores.find(j => j.id == btn.dataset.editar);
            abrirModal('Editar Jogador', CAMPOS_JOGADOR, jogador, async (dados) => {
                await salvarJogador(dados, true);
            });
        });
    });

    document.querySelectorAll('[data-eliminar]').forEach(btn => {
        btn.addEventListener('click', async () => {
            if (!(await confirmarEliminar('Eliminar este jogador?'))) return;
            await fetch('../api/jogadores.php', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: btn.dataset.eliminar }),
            });
            mostrarToast('Jogador eliminado.');
            carregarJogadoresAdmin();
        });
    });
}

async function salvarJogador(dados, editar) {
    try {
        const response = await fetch('../api/jogadores.php', {
            method: editar ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados),
        });
        const resultado = await response.json();

        if (!resultado.success) {
            mostrarToast(resultado.message || 'Erro ao guardar.', true);
            return;
        }

        mostrarToast('Jogador guardado com sucesso.');
        carregarJogadoresAdmin();

    } catch (err) {
        mostrarToast('Erro de ligação ao servidor.', true);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    carregarJogadoresAdmin();

    document.getElementById('btn-novo-jogador').addEventListener('click', () => {
        abrirModal('Novo Jogador', CAMPOS_JOGADOR, {}, async (dados) => {
            await salvarJogador(dados, false);
        });
    });
});
