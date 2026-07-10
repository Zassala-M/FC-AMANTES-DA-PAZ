async function carregarDashboard() {
    try {
        const [jogadoresRes, jogosRes, resultadosRes, estatisticasRes] = await Promise.all([
            fetch('../api/jogadores.php'),
            fetch('../api/jogos.php'),
            fetch('../api/resultados.php'),
            fetch('../api/estatisticas.php'),
        ]);

        const jogadores = await jogadoresRes.json();
        const jogos = await jogosRes.json();
        const resultados = await resultadosRes.json();
        const estatisticas = await estatisticasRes.json();
        const atual = Array.isArray(estatisticas) && estatisticas.length > 0 ? estatisticas[0] : null;

        document.getElementById('dash-jogadores').textContent = Array.isArray(jogadores) ? jogadores.length : 0;
        document.getElementById('dash-jogos-agendados').textContent =
            Array.isArray(jogos) ? jogos.filter(j => j.estado === 'agendado').length : 0;
        document.getElementById('dash-vitorias').textContent = atual ? atual.vitorias : 0;
        document.getElementById('dash-golos').textContent = atual ? atual.golos_marcados : 0;

        renderizarUltimosResultados(Array.isArray(resultados) ? resultados : []);
        renderizarProximosJogos(Array.isArray(jogos) ? jogos : []);

    } catch (err) {
        console.error('Erro ao carregar dashboard:', err);
    }
}

function renderizarUltimosResultados(resultados) {
    const container = document.getElementById('dash-ultimos-resultados');
    const ultimos = resultados.slice(0, 5);

    if (ultimos.length === 0) {
        container.innerHTML = '<p class="admin-empty">Sem resultados registados.</p>';
        return;
    }

    container.innerHTML = ultimos.map(r => {
        const casa = r.casa_fora === 'casa';
        const equipaCasa = casa ? 'FC Amantes da Paz' : r.adversario;
        const equipaFora = casa ? r.adversario : 'FC Amantes da Paz';
        return `
            <div class="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                <span class="text-sm">${equipaCasa} vs ${equipaFora}</span>
                <span class="font-display text-primary">${r.golos_casa} - ${r.golos_fora}</span>
            </div>
        `;
    }).join('');
}

function renderizarProximosJogos(jogos) {
    const container = document.getElementById('dash-proximos-jogos');
    const proximos = jogos.filter(j => j.estado === 'agendado').slice(0, 5);

    if (proximos.length === 0) {
        container.innerHTML = '<p class="admin-empty">Sem jogos agendados.</p>';
        return;
    }

    container.innerHTML = proximos.map(j => `
        <div class="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
            <span class="text-sm">${j.casa_fora === 'casa' ? 'vs' : '@'} ${j.adversario}</span>
            <span class="text-sm text-muted-foreground">${new Date(j.data_hora).toLocaleDateString('pt-PT')}</span>
        </div>
    `).join('');
}

document.addEventListener('DOMContentLoaded', carregarDashboard);
