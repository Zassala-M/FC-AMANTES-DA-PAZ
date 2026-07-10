const CAMPOS_GALERIA = [
    { name: 'imagem', label: 'Imagem', type: 'image', pasta: 'galeria', required: true },
    { name: 'legenda', label: 'Legenda', type: 'text' },
    { name: 'categoria', label: 'Categoria', type: 'text' },
];

async function carregarGaleriaAdmin() {
    const grid = document.getElementById('galeria-admin-grid');

    try {
        const response = await fetch('../api/galeria.php');
        const imagens = await response.json();

        if (!Array.isArray(imagens) || imagens.length === 0) {
            grid.innerHTML = '<p class="admin-empty">Nenhuma imagem na galeria.</p>';
            return;
        }

        grid.innerHTML = imagens.map(criarCardAdminGaleria).join('');
        ligarBotoesGaleria(imagens);

    } catch (err) {
        grid.innerHTML = '<p class="admin-empty">Erro ao carregar galeria.</p>';
    }
}

function criarCardAdminGaleria(g) {
    return `
        <div class="match-card">
            <div class="flex items-start gap-4">
                <img src="${g.imagem || '../placeholder.svg'}" alt="${g.legenda || 'Imagem da galeria'}" class="w-16 h-16 rounded-lg object-cover">
                <div class="flex-1">
                    <h3 class="font-display text-primary">${g.legenda || '(sem legenda)'}</h3>
                    ${g.categoria ? `<p class="text-sm text-muted-foreground">${g.categoria}</p>` : ''}
                </div>
                <div class="flex gap-1">
                    <button class="admin-btn" style="flex:none;padding:8px;" data-editar="${g.id}">✏️</button>
                    <button class="admin-btn" style="flex:none;padding:8px;" data-eliminar="${g.id}">🗑️</button>
                </div>
            </div>
        </div>
    `;
}

function ligarBotoesGaleria(imagens) {
    document.querySelectorAll('[data-editar]').forEach(btn => {
        btn.addEventListener('click', () => {
            const imagem = imagens.find(g => g.id == btn.dataset.editar);
            abrirModal('Editar Imagem', CAMPOS_GALERIA, imagem, async (dados) => {
                await salvarGaleria(dados, true);
            });
        });
    });

    document.querySelectorAll('[data-eliminar]').forEach(btn => {
        btn.addEventListener('click', async () => {
            if (!(await confirmarEliminar('Eliminar esta imagem da galeria?'))) return;
            await fetch('../api/galeria.php', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: btn.dataset.eliminar }),
            });
            mostrarToast('Imagem eliminada.');
            carregarGaleriaAdmin();
        });
    });
}

async function salvarGaleria(dados, editar) {
    try {
        const response = await fetch('../api/galeria.php', {
            method: editar ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados),
        });
        const resultado = await response.json();

        if (!resultado.success) {
            mostrarToast(resultado.message || 'Erro ao guardar.', true);
            return;
        }

        mostrarToast('Imagem guardada com sucesso.');
        carregarGaleriaAdmin();

    } catch (err) {
        mostrarToast('Erro de ligação ao servidor.', true);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    carregarGaleriaAdmin();

    document.getElementById('btn-nova-imagem').addEventListener('click', () => {
        abrirModal('Nova Imagem', CAMPOS_GALERIA, {}, async (dados) => {
            await salvarGaleria(dados, false);
        });
    });
});
