async function carregarEstatisticas() {
    try {
        const response = await fetch('api/estatisticas.php');
        const temporadas = await response.json();
        const atual = Array.isArray(temporadas) && temporadas.length > 0 ? temporadas[0] : null;

        if (atual) {
            document.getElementById('stat-jogos').textContent = atual.jogos_disputados;
            document.getElementById('stat-vitorias').textContent = atual.vitorias;
            document.getElementById('stat-golos').textContent = atual.golos_marcados;
            document.getElementById('stat-ved').textContent = `${atual.vitorias}-${atual.empates}-${atual.derrotas}`;
        }
    } catch (err) {
        console.error('Erro ao carregar estatisticas gerais:', err);
    }
}

async function carregarRankings() {
    try {
        const response = await fetch('api/jogadores.php');
        const jogadores = await response.json();

        const marcadores = [...jogadores].sort((a, b) => b.golos - a.golos).slice(0, 5);
        const assistentes = [...jogadores].sort((a, b) => b.assistencias - a.assistencias).slice(0, 5);

        document.getElementById('top-marcadores').innerHTML = marcadores.map(j =>
            criarLinhaRanking(j.nome, j.golos, 'golos')
        ).join('');

        document.getElementById('top-assistentes').innerHTML = assistentes.map(j =>
            criarLinhaRanking(j.nome, j.assistencias, 'assist.')
        ).join('');

    } catch (err) {
        console.error('Erro ao carregar rankings:', err);
    }
}

function criarLinhaRanking(nome, valor, label) {
    return `
        <div class="flex items-center justify-between">
            <span class="text-sm">${nome}</span>
            <span class="text-sm font-medium text-primary">${valor} ${label}</span>
        </div>
    `;
}

document.addEventListener('DOMContentLoaded', () => {
    carregarEstatisticas();
    carregarRankings();
});
