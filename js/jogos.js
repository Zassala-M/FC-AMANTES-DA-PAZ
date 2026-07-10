const ICONS = {
    calendar: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-primary"><path d="M8 2v4"></path><path d="M16 2v4"></path><rect width="18" height="18" x="3" y="4" rx="2"></rect><path d="M3 10h18"></path></svg>',
    house: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-primary"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"></path><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg>',
    clock: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-primary"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>',
    pin: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-primary"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"></path><circle cx="12" cy="10" r="3"></circle></svg>',
};

async function carregarJogos() {
    const lista = document.getElementById('jogos-lista');

    try {
        const response = await fetch('api/jogos.php');
        const jogos = await response.json();

        const agendados = jogos.filter(j => j.estado === 'agendado');

        if (agendados.length === 0) {
            lista.innerHTML = '<p class="text-muted-foreground text-center">Sem jogos agendados de momento.</p>';
            return;
        }

        lista.innerHTML = agendados.map(criarCardJogo).join('');

    } catch (err) {
        lista.innerHTML = '<p class="text-muted-foreground text-center">Erro ao carregar a agenda.</p>';
    }
}

function criarCardJogo(jogo) {
    const dt = new Date(jogo.data_hora);
    const dataFormatada = dt.toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const horaFormatada = dt.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
    const casa = jogo.casa_fora === 'casa';

    return `
        <div class="match-card">
            <div class="flex flex-col md:flex-row md:items-center gap-6">
                <div class="flex items-center gap-3 md:w-48">
                    ${ICONS.calendar}
                    <span class="text-sm capitalize">${dataFormatada}</span>
                </div>
                <div class="flex-1">
                    <div class="flex items-center justify-between gap-4">
                        <div class="flex items-center gap-2">
                            ${casa ? ICONS.house : ''}
                            <span class="font-medium">${casa ? 'FC Amantes da Paz' : jogo.adversario}</span>
                        </div>
                        <span class="text-muted-foreground">vs</span>
                        <span class="font-medium">${casa ? jogo.adversario : 'FC Amantes da Paz'}</span>
                    </div>
                    ${jogo.competicao ? `<span class="badge-gold mt-2 inline-block">${jogo.competicao}</span>` : ''}
                </div>
                <div class="flex flex-col gap-1 md:text-right">
                    <div class="flex items-center gap-2 text-sm text-muted-foreground">${ICONS.clock}${horaFormatada}</div>
                    <div class="flex items-center gap-2 text-sm text-muted-foreground">${ICONS.pin}${jogo.local_jogo || ''}</div>
                </div>
            </div>
        </div>
    `;
}

document.addEventListener('DOMContentLoaded', carregarJogos);
