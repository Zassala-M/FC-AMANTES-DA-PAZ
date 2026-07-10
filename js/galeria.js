let TODAS_IMAGENS = [];

async function carregarGaleria() {
    const grid = document.getElementById('galeria-grid');

    try {
        const response = await fetch('api/galeria.php');
        TODAS_IMAGENS = await response.json();
        renderizarGaleria(TODAS_IMAGENS);
    } catch (err) {
        grid.innerHTML = '<p class="text-muted-foreground col-span-full text-center py-16">Erro ao carregar a galeria.</p>';
    }
}

function renderizarGaleria(imagens) {
    const grid = document.getElementById('galeria-grid');

    if (!Array.isArray(imagens) || imagens.length === 0) {
        grid.innerHTML = '<p class="text-muted-foreground col-span-full text-center py-16">Nenhuma imagem disponível</p>';
        return;
    }

    grid.innerHTML = imagens.map(img => `
        <div class="relative aspect-square rounded-lg overflow-hidden group">
            <img src="${img.imagem}" alt="${img.legenda || ''}"
                class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110">
            ${img.legenda ? `<div class="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                <span class="text-sm text-foreground">${img.legenda}</span>
            </div>` : ''}
        </div>
    `).join('');
}

function configurarFiltros() {
    const botoes = document.querySelectorAll('#galeria-filtros button');

    botoes.forEach(btn => {
        btn.addEventListener('click', () => {
            botoes.forEach(b => b.className = 'px-4 py-2 rounded-full text-sm font-medium transition-colors bg-muted text-muted-foreground hover:bg-muted/80');
            btn.className = 'px-4 py-2 rounded-full text-sm font-medium transition-colors bg-primary text-primary-foreground';

            const categoria = btn.dataset.categoria;
            const filtradas = categoria ? TODAS_IMAGENS.filter(img => img.categoria === categoria) : TODAS_IMAGENS;
            renderizarGaleria(filtradas);
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    carregarGaleria();
    configurarFiltros();
});
