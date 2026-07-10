const TROFEU_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-primary-foreground">
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path>
    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path>
    <path d="M4 22h16"></path>
    <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path>
    <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path>
    <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path>
</svg>`;

async function carregarPremios() {
    const grid = document.getElementById('premios-grid');

    try {
        const response = await fetch('api/premios.php');
        const premios = await response.json();

        if (!Array.isArray(premios) || premios.length === 0) {
            grid.innerHTML = '<p class="text-muted-foreground col-span-full text-center">Ainda sem premios registados.</p>';
            return;
        }

        grid.innerHTML = premios.map(criarCardPremio).join('');

    } catch (err) {
        grid.innerHTML = '<p class="text-muted-foreground col-span-full text-center">Erro ao carregar premios.</p>';
    }
}

function criarCardPremio(p) {
    return `
        <div class="match-card border-gold-glow">
            <div class="flex items-start gap-4">
                <div class="w-12 h-12 rounded-full gold-shimmer flex items-center justify-center flex-shrink-0">
                    ${p.imagem ? `<img src="${p.imagem}" class="w-full h-full rounded-full object-cover">` : TROFEU_ICON}
                </div>
                <div>
                    <h3 class="font-display text-lg text-gold-gradient mb-1">${p.titulo}</h3>
                    <p class="text-sm text-muted-foreground mb-2">${p.ano}</p>
                    ${p.descricao ? `<p class="text-sm text-muted-foreground mt-2">${p.descricao}</p>` : ''}
                </div>
            </div>
        </div>
    `;
}

document.addEventListener('DOMContentLoaded', carregarPremios);
