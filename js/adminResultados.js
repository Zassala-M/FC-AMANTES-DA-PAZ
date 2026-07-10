let JOGOS_DISPONIVEIS = [];
let JOGADORES_DISPONIVEIS = [];

async function carregarResultadosAdmin() {
    const lista = document.getElementById('resultados-admin-lista');

    try {
        const [resResultados, resJogos, resJogadores] = await Promise.all([
            fetch('../api/resultados.php'),
            fetch('../api/jogos.php'),
            fetch('../api/jogadores.php'),
        ]);
        const resultados = await resResultados.json();
        JOGOS_DISPONIVEIS = await resJogos.json();
        JOGADORES_DISPONIVEIS = await resJogadores.json();

        if (!Array.isArray(resultados) || resultados.length === 0) {
            lista.innerHTML = '<p class="admin-empty">Nenhum resultado registado.</p>';
            return;
        }

        lista.innerHTML = resultados.map(criarLinhaAdminResultado).join('');
        ligarBotoesResultado(resultados);

    } catch (err) {
        lista.innerHTML = '<p class="admin-empty">Erro ao carregar resultados.</p>';
    }
}

function resumoMarcadores(r) {
    if (!Array.isArray(r.marcadores) || r.marcadores.length === 0) return '';

    // Agrupa golos do mesmo jogador (ex: "Messi 2x")
    const contagem = new Map();
    r.marcadores.forEach(m => {
        const chave = m.jogador_nome || 'Autogolo';
        contagem.set(chave, (contagem.get(chave) || 0) + 1);
    });

    return [...contagem.entries()]
        .map(([nome, n]) => n > 1 ? `${nome} ${n}x` : nome)
        .join(', ');
}

function criarLinhaAdminResultado(r) {
    const casa = r.casa_fora === 'casa';
    const dataFormatada = new Date(r.data_hora).toLocaleDateString('pt-PT');
    const marcadoresTexto = resumoMarcadores(r);
    const golosEquipa = casa ? r.golos_casa : r.golos_fora;
    const totalAtribuido = Array.isArray(r.marcadores) ? r.marcadores.length : 0;
    const incompleto = totalAtribuido !== golosEquipa;

    return `
        <div class="match-card">
            <div class="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <div class="flex items-center gap-4">
                        <span class="font-medium">${casa ? 'FC Amantes da Paz' : r.adversario}</span>
                        <span class="text-2xl font-display text-primary">${r.golos_casa} - ${r.golos_fora}</span>
                        <span class="font-medium">${casa ? r.adversario : 'FC Amantes da Paz'}</span>
                    </div>
                    <p class="text-sm text-muted-foreground mt-1">${dataFormatada}</p>
                    ${marcadoresTexto ? `<p class="text-sm text-muted-foreground mt-1">⚽ ${marcadoresTexto}</p>` : ''}
                    ${incompleto ? `<p class="text-sm mt-1" style="color:#c00;">⚠️ Faltam marcadores: ${totalAtribuido}/${golosEquipa} golos atribuídos</p>` : ''}
                    ${r.observacoes ? `<p class="text-sm text-muted-foreground mt-1">${r.observacoes}</p>` : ''}
                </div>
                <div class="flex items-center gap-2">
                    ${r.competicao ? `<span class="badge-gold">${r.competicao}</span>` : ''}
                    <button class="admin-btn" style="flex:none;padding:8px;" data-editar="${r.id}">✏️</button>
                    <button class="admin-btn" style="flex:none;padding:8px;" data-eliminar="${r.id}">🗑️</button>
                </div>
            </div>
        </div>
    `;
}

function camposResultado() {
    return [
        {
            name: 'jogo_id', label: 'Jogo', type: 'select', required: true,
            options: JOGOS_DISPONIVEIS.map(j => ({
                value: j.id,
                label: `${j.adversario} — ${new Date(j.data_hora).toLocaleDateString('pt-PT')}`,
            })),
        },
        { name: 'golos_casa', label: 'Golos Casa', type: 'number', required: true },
        { name: 'golos_fora', label: 'Golos Fora', type: 'number', required: true },
        {
            name: 'golos_eventos', label: 'Marcadores dos golos', type: 'marcadores',
            jogadores: JOGADORES_DISPONIVEIS,
            jogos: JOGOS_DISPONIVEIS,
        },
        { name: 'observacoes', label: 'Observações (opcional)', type: 'text' },
    ];
}

function ligarBotoesResultado(resultados) {
    document.querySelectorAll('[data-editar]').forEach(btn => {
        btn.addEventListener('click', () => {
            const r = resultados.find(res => res.id == btn.dataset.editar);
            const valores = {
                ...r,
                golos_eventos: (r.marcadores || []).map(m => ({
                    jogador_id: m.jogador_id,
                    assistencia_id: m.assistencia_id,
                })),
            };
            abrirModal('Editar Resultado', camposResultado(), valores, async (dados) => {
                await salvarResultado(dados, true);
            });
        });
    });

    document.querySelectorAll('[data-eliminar]').forEach(btn => {
        btn.addEventListener('click', async () => {
            if (!(await confirmarEliminar('Eliminar este resultado?'))) return;
            await fetch('../api/resultados.php', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: btn.dataset.eliminar }),
            });
            mostrarToast('Resultado eliminado.');
            carregarResultadosAdmin();
        });
    });
}

async function salvarResultado(dados, editar) {
    try {
        const response = await fetch('../api/resultados.php', {
            method: editar ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados),
        });
        const resultado = await response.json();

        if (!resultado.success) {
            mostrarToast(resultado.message || 'Erro ao guardar.', true);
            return;
        }

        mostrarToast('Resultado guardado com sucesso.');
        carregarResultadosAdmin();

    } catch (err) {
        mostrarToast('Erro de ligação ao servidor.', true);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    carregarResultadosAdmin();

    document.getElementById('btn-novo-resultado').addEventListener('click', () => {
        abrirModal('Novo Resultado', camposResultado(), { golos_eventos: [] }, async (dados) => {
            await salvarResultado(dados, false);
        });
    });
});
