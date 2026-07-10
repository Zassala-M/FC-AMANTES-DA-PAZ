function formatarDataHora(dataHora) {
    const d = new Date(dataHora.replace(' ', 'T'));
    const dataFmt = d.toLocaleDateString('pt-PT', { day: '2-digit', month: 'long', year: 'numeric' });
    const horaFmt = d.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
    return `${dataFmt} às ${horaFmt}`;
}

async function carregarProximoJogo() {
    const container = document.getElementById('proximo-jogo-conteudo');
    if (!container) return;

    try {
        const response = await fetch('api/jogos.php');
        const jogos = await response.json();

        if (!Array.isArray(jogos)) throw new Error('Resposta inválida');

        const proximo = jogos.find(j => j.estado === 'agendado');

        if (!proximo) {
            container.innerHTML = '<p class="text-muted-foreground text-center py-8">Nenhum jogo agendado</p>';
            return;
        }

        const casa = proximo.casa_fora === 'casa';
        const equipaCasa = casa ? 'FC Amantes da Paz' : proximo.adversario;
        const equipaFora = casa ? proximo.adversario : 'FC Amantes da Paz';

        container.innerHTML = `
            <div class="flex items-center justify-center gap-6 py-4 mb-4">
                <div class="text-center flex-1">
                    <p class="text-sm font-medium ${casa ? 'text-primary' : ''}">${equipaCasa}</p>
                </div>
                <span class="text-lg text-muted-foreground font-display">vs</span>
                <div class="text-center flex-1">
                    <p class="text-sm font-medium ${!casa ? 'text-primary' : ''}">${equipaFora}</p>
                </div>
            </div>
            <div class="space-y-2 pt-4 border-t border-border/30 text-sm text-muted-foreground text-center">
                <p>${formatarDataHora(proximo.data_hora)}</p>
                ${proximo.local_jogo ? `<p>${proximo.local_jogo}</p>` : ''}
                ${proximo.competicao ? `<p class="text-primary">${proximo.competicao}</p>` : ''}
            </div>
        `;

    } catch (err) {
        console.error('Erro ao carregar próximo jogo:', err);
        container.innerHTML = '<p class="text-muted-foreground text-center py-8">Erro ao carregar</p>';
    }
}

async function carregarUltimoResultado() {
    const container = document.getElementById('resultado-conteudo');
    const badge = document.getElementById('resultado-badge');
    if (!container) return;

    try {
        const response = await fetch('api/resultados.php');
        const resultados = await response.json();

        if (!Array.isArray(resultados)) throw new Error('Resposta inválida');

        const ultimo = resultados[0];

        if (!ultimo) {
            container.innerHTML = '<p class="text-muted-foreground text-center py-8">Nenhum resultado registado</p>';
            if (badge) badge.style.display = 'none';
            return;
        }

        const casa = ultimo.casa_fora === 'casa';
        const equipaCasa = casa ? 'FC Amantes da Paz' : ultimo.adversario;
        const equipaFora = casa ? ultimo.adversario : 'FC Amantes da Paz';
        const nossosGolos = casa ? ultimo.golos_casa : ultimo.golos_fora;
        const golosAdversario = casa ? ultimo.golos_fora : ultimo.golos_casa;

        let resultadoTexto = 'Empate';
        let corBadge = 'bg-yellow-500/20 text-yellow-400';
        if (nossosGolos > golosAdversario) {
            resultadoTexto = 'Vitória';
            corBadge = 'bg-green-500/20 text-green-400';
        } else if (nossosGolos < golosAdversario) {
            resultadoTexto = 'Derrota';
            corBadge = 'bg-red-500/20 text-red-400';
        }

        if (badge) {
            badge.textContent = resultadoTexto;
            badge.className = `px-3 py-1 rounded-full text-xs font-medium ${corBadge}`;
        }

        container.innerHTML = `
            <div class="flex items-center justify-center gap-6 py-6 mb-4">
                <div class="text-center">
                    <p class="text-sm text-muted-foreground mb-2">${equipaCasa}</p>
                    <span class="text-4xl font-display ${casa ? 'text-primary' : ''}">${ultimo.golos_casa}</span>
                </div><span class="text-xl text-muted-foreground">-</span>
                <div class="text-center">
                    <p class="text-sm text-muted-foreground mb-2">${equipaFora}</p>
                    <span class="text-4xl font-display ${!casa ? 'text-primary' : ''}">${ultimo.golos_fora}</span>
                </div>
            </div>
            ${ultimo.observacoes ? `
            <div class="space-y-3 pt-4 border-t border-border/30">
                <div class="flex items-start gap-3">
                    <div>
                        <p class="text-xs text-muted-foreground mb-1">Destaques</p>
                        <p class="text-sm font-medium text-primary">${ultimo.observacoes}</p>
                    </div>
                </div>
            </div>` : ''}
        `;

    } catch (err) {
        console.error('Erro ao carregar último resultado:', err);
        container.innerHTML = '<p class="text-muted-foreground text-center py-8">Erro ao carregar</p>';
        if (badge) badge.style.display = 'none';
    }
}

async function carregarPremioDestaque() {
    const container = document.getElementById('premio-conteudo');
    if (!container) return;

    try {
        const response = await fetch('api/premios.php');
        const premios = await response.json();

        if (!Array.isArray(premios)) throw new Error('Resposta inválida');

        const destaque = premios[0];

        if (!destaque) {
            container.innerHTML = '<p class="text-muted-foreground text-center py-8">Nenhum prémio registado</p>';
            return;
        }

        container.innerHTML = `
            ${destaque.imagem ? `
            <div class="w-full h-32 rounded-lg overflow-hidden mb-4 bg-muted">
                <img src="${destaque.imagem}" alt="${destaque.titulo}" class="w-full h-full object-cover">
            </div>` : ''}
            <h4 class="text-xl font-display text-gold-gradient mb-1">${destaque.titulo}</h4>
            <span class="badge-gold inline-block mb-3">${destaque.ano}</span>
            ${destaque.descricao ? `<p class="text-sm text-muted-foreground">${destaque.descricao}</p>` : ''}
            <a href="premios.html" class="inline-block mt-4 text-sm text-primary hover:underline">Ver todos os prémios →</a>
        `;

    } catch (err) {
        console.error('Erro ao carregar prémio em destaque:', err);
        container.innerHTML = '<p class="text-muted-foreground text-center py-8">Erro ao carregar</p>';
    }
}

async function carregarEstatisticasHome() {
    try {
        const response = await fetch('api/estatisticas.php');
        const temporadas = await response.json();
        const atual = Array.isArray(temporadas) && temporadas.length > 0 ? temporadas[0] : null;

        if (!atual) return;

        document.getElementById('home-stat-jogos').textContent = atual.jogos_disputados;
        document.getElementById('home-stat-vitorias').textContent = atual.vitorias;
        document.getElementById('home-stat-golos').textContent = atual.golos_marcados;
        document.getElementById('home-stat-cleansheets').textContent = atual.clean_sheets;

    } catch (err) {
        console.error('Erro ao carregar estatisticas da home:', err);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    carregarProximoJogo();
    carregarUltimoResultado();
    carregarPremioDestaque();
    carregarEstatisticasHome();
});
