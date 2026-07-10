async function carregarJogadores() {
    const grid = document.getElementById('jogadores-grid');

    try {
        const response = await fetch('api/jogadores.php');
        const jogadores = await response.json();

        if (!Array.isArray(jogadores) || jogadores.length === 0) {
            grid.innerHTML = '<p class="text-muted-foreground col-span-full text-center">Nenhum jogador registado.</p>';
            return;
        }

        grid.innerHTML = jogadores.map(criarCardJogador).join('');

    } catch (err) {
        grid.innerHTML = '<p class="text-muted-foreground col-span-full text-center">Erro ao carregar jogadores.</p>';
    }
}

function criarCardJogador(jogador) {
    const foto = jogador.foto || 'placeholder.svg';
    const nomeCompleto = jogador.nome_completo || jogador.nome;

    return `
        <button class="player-card text-left w-full group cursor-pointer">
            <div class="relative aspect-[3/4] bg-muted overflow-hidden">
                <img src="${foto}" alt="${nomeCompleto}"
                    class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110">
                <div class="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-80"></div>
                <div class="absolute top-4 right-4 w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                    <span class="text-xl font-display text-primary-foreground">${jogador.numero}</span>
                </div>
                <div class="absolute bottom-4 left-4"><span class="badge-gold">${jogador.posicao}</span></div>
            </div>
            <div class="p-4">
                <h3 class="text-lg font-display text-gold-gradient mb-1">${jogador.nome}</h3>
                <p class="text-sm text-muted-foreground">${nomeCompleto}</p>
                <div class="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
                    <span>${jogador.golos} golos</span><span>•</span><span>${jogador.assistencias} assist.</span>
                </div>
            </div>
        </button>
    `;
}

document.addEventListener('DOMContentLoaded', carregarJogadores);
