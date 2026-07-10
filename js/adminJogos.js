const CAMPOS_JOGO = [
    { name: 'adversario', label: 'Adversário', type: 'text', required: true },
    { name: 'data_hora', label: 'Data e hora', type: 'datetime-local', required: true },
    { name: 'local_jogo', label: 'Local', type: 'text' },
    {
        name: 'casa_fora', label: 'Casa ou Fora', type: 'select', required: true,
        options: [{ value: 'casa', label: 'Casa' }, { value: 'fora', label: 'Fora' }],
    },
    { name: 'competicao', label: 'Competição', type: 'text' },
    {
        name: 'estado', label: 'Estado', type: 'select', required: true,
        options: [
            { value: 'agendado', label: 'Agendado' },
            { value: 'realizado', label: 'Realizado' },
            { value: 'adiado', label: 'Adiado' },
            { value: 'cancelado', label: 'Cancelado' },
        ],
    },
];

async function carregarJogosAdmin() {
    const lista = document.getElementById('jogos-admin-lista');

    try {
        const response = await fetch('../api/jogos.php');
        const jogos = await response.json();

        if (!Array.isArray(jogos) || jogos.length === 0) {
            lista.innerHTML = '<p class="admin-empty">Nenhum jogo registado.</p>';
            return;
        }

        lista.innerHTML = jogos.map(criarLinhaAdminJogo).join('');
        ligarBotoesJogo(jogos);

    } catch (err) {
        lista.innerHTML = '<p class="admin-empty">Erro ao carregar jogos.</p>';
    }
}

function criarLinhaAdminJogo(j) {
    const dt = new Date(j.data_hora);
    const dataFormatada = dt.toLocaleDateString('pt-PT') + ' às ' + dt.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });

    return `
        <div class="match-card">
            <div class="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h3 class="font-display text-primary">${j.casa_fora === 'casa' ? 'vs ' : '@ '}${j.adversario}</h3>
                    <p class="text-sm text-muted-foreground">${dataFormatada} • ${j.local_jogo || ''}</p>
                    <span class="badge-gold mt-1 inline-block text-xs">${j.estado}</span>
                </div>
                <div class="flex gap-1">
                    <button class="admin-btn" style="flex:none;padding:8px;" data-editar="${j.id}">✏️</button>
                    <button class="admin-btn" style="flex:none;padding:8px;" data-eliminar="${j.id}">🗑️</button>
                </div>
            </div>
        </div>
    `;
}

function ligarBotoesJogo(jogos) {
    document.querySelectorAll('[data-editar]').forEach(btn => {
        btn.addEventListener('click', () => {
            const jogo = jogos.find(j => j.id == btn.dataset.editar);
            const valores = { ...jogo, data_hora: jogo.data_hora.replace(' ', 'T').slice(0, 16) };
            abrirModal('Editar Jogo', CAMPOS_JOGO, valores, async (dados) => {
                await salvarJogo(dados, true);
            });
        });
    });

    document.querySelectorAll('[data-eliminar]').forEach(btn => {
        btn.addEventListener('click', async () => {
            if (!(await confirmarEliminar('Eliminar este jogo?'))) return;
            await fetch('../api/jogos.php', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: btn.dataset.eliminar }),
            });
            mostrarToast('Jogo eliminado.');
            carregarJogosAdmin();
        });
    });
}

async function salvarJogo(dados, editar) {
    try {
        const response = await fetch('../api/jogos.php', {
            method: editar ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados),
        });
        const resultado = await response.json();

        if (!resultado.success) {
            mostrarToast(resultado.message || 'Erro ao guardar.', true);
            return;
        }

        mostrarToast('Jogo guardado com sucesso.');
        carregarJogosAdmin();

    } catch (err) {
        mostrarToast('Erro de ligação ao servidor.', true);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    carregarJogosAdmin();

    document.getElementById('btn-novo-jogo').addEventListener('click', () => {
        abrirModal('Novo Jogo', CAMPOS_JOGO, { estado: 'agendado', casa_fora: 'casa' }, async (dados) => {
            await salvarJogo(dados, false);
        });
    });
});
