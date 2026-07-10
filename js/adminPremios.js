const CAMPOS_PREMIO = [
    { name: 'titulo', label: 'Título', type: 'text', required: true },
    { name: 'ano', label: 'Ano', type: 'number', required: true },
    { name: 'imagem', label: 'Imagem do prémio', type: 'image', pasta: 'premios' },
    { name: 'descricao', label: 'Descrição', type: 'textarea' },
];

async function carregarPremiosAdmin() {
    const grid = document.getElementById('premios-admin-grid');

    try {
        const response = await fetch('../api/premios.php');
        const premios = await response.json();

        if (!Array.isArray(premios) || premios.length === 0) {
            grid.innerHTML = '<p class="admin-empty">Nenhum prémio registado.</p>';
            return;
        }

        grid.innerHTML = premios.map(criarCardAdminPremio).join('');
        ligarBotoesPremio(premios);

    } catch (err) {
        grid.innerHTML = '<p class="admin-empty">Erro ao carregar prémios.</p>';
    }
}

function criarCardAdminPremio(p) {
    return `
        <div class="match-card">
            <div class="flex items-start gap-4">
                <div class="w-12 h-12 rounded-full gold-shimmer flex items-center justify-center flex-shrink-0 text-primary-foreground">🏆</div>
                <div class="flex-1">
                    <h3 class="font-display text-primary">${p.titulo}</h3>
                    <p class="text-sm text-muted-foreground">${p.ano}</p>
                    ${p.descricao ? `<p class="text-sm text-muted-foreground mt-1">${p.descricao}</p>` : ''}
                </div>
                <div class="flex gap-1">
                    <button class="admin-btn" style="flex:none;padding:8px;" data-editar="${p.id}">✏️</button>
                    <button class="admin-btn" style="flex:none;padding:8px;" data-eliminar="${p.id}">🗑️</button>
                </div>
            </div>
        </div>
    `;
}

function ligarBotoesPremio(premios) {
    document.querySelectorAll('[data-editar]').forEach(btn => {
        btn.addEventListener('click', () => {
            const premio = premios.find(p => p.id == btn.dataset.editar);
            abrirModal('Editar Prémio', CAMPOS_PREMIO, premio, async (dados) => {
                await salvarPremio(dados, true);
            });
        });
    });

    document.querySelectorAll('[data-eliminar]').forEach(btn => {
        btn.addEventListener('click', async () => {
            if (!(await confirmarEliminar('Eliminar este prémio?'))) return;
            await fetch('../api/premios.php', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: btn.dataset.eliminar }),
            });
            mostrarToast('Prémio eliminado.');
            carregarPremiosAdmin();
        });
    });
}

async function salvarPremio(dados, editar) {
    try {
        const response = await fetch('../api/premios.php', {
            method: editar ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados),
        });
        const resultado = await response.json();

        if (!resultado.success) {
            mostrarToast(resultado.message || 'Erro ao guardar.', true);
            return;
        }

        mostrarToast('Prémio guardado com sucesso.');
        carregarPremiosAdmin();

    } catch (err) {
        mostrarToast('Erro de ligação ao servidor.', true);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    carregarPremiosAdmin();

    document.getElementById('btn-novo-premio').addEventListener('click', () => {
        abrirModal('Novo Prémio', CAMPOS_PREMIO, {}, async (dados) => {
            await salvarPremio(dados, false);
        });
    });
});
