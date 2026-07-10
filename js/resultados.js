const ICON_CALENDAR = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-primary"><path d="M8 2v4"></path><path d="M16 2v4"></path><rect width="18" height="18" x="3" y="4" rx="2"></rect><path d="M3 10h18"></path></svg>';
const ICON_STAR = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-primary"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.9"></path></svg>';

async function carregarResultados() {
    const lista = document.getElementById('resultados-lista');

    try {
        const response = await fetch('api/resultados.php');
        const resultados = await response.json();

        if (!Array.isArray(resultados) || resultados.length === 0) {
            lista.innerHTML = '<p class="text-muted-foreground text-center">Ainda sem resultados registados.</p>';
            return;
        }

        lista.innerHTML = resultados.map(criarCardResultado).join('');

    } catch (err) {
        lista.innerHTML = '<p class="text-muted-foreground text-center">Erro ao carregar resultados.</p>';
    }
}

function criarCardResultado(r) {
    const casa = r.casa_fora === 'casa';
    const golosClube = casa ? r.golos_casa : r.golos_fora;
    const golosAdversario = casa ? r.golos_fora : r.golos_casa;

    let letra, cor;
    if (golosClube > golosAdversario) { letra = 'V'; cor = 'bg-green-500/20 text-green-400'; }
    else if (golosClube < golosAdversario) { letra = 'D'; cor = 'bg-red-500/20 text-red-400'; }
    else { letra = 'E'; cor = 'bg-yellow-500/20 text-yellow-400'; }

    const dataFormatada = new Date(r.data_hora).toLocaleDateString('pt-PT');

    return `
        <div class="match-card">
            <div class="flex items-start gap-4">
                <div class="w-10 h-10 rounded-full ${cor} flex items-center justify-center font-display text-lg">${letra}</div>
                <div class="flex-1">
                    <div class="flex items-center gap-3 mb-3">
                        <div class="flex items-center gap-2 text-sm text-muted-foreground">${ICON_CALENDAR}${dataFormatada}</div>
                        ${r.competicao ? `<span class="badge-gold text-xs">${r.competicao}</span>` : ''}
                    </div>
                    <div class="flex items-center gap-4 mb-4">
                        <span class="font-medium">${casa ? 'FC Amantes da Paz' : r.adversario}</span>
                        <div class="flex items-center gap-2">
                            <span class="text-2xl font-display text-primary">${r.golos_casa}</span>
                            <span class="text-muted-foreground">-</span>
                            <span class="text-2xl font-display">${r.golos_fora}</span>
                        </div>
                        <span class="font-medium">${casa ? r.adversario : 'FC Amantes da Paz'}</span>
                    </div>
                    ${r.observacoes ? `<div class="flex items-center gap-2 text-sm pt-3 border-t border-border/30">${ICON_STAR}<span class="text-muted-foreground">${r.observacoes}</span></div>` : ''}
                </div>
            </div>
        </div>
    `;
}

document.addEventListener('DOMContentLoaded', carregarResultados);
