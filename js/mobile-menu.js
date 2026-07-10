document.addEventListener('DOMContentLoaded', () => {
    const botao = document.getElementById('mobile-menu-btn');
    const painel = document.getElementById('mobile-menu-panel');

    if (!botao || !painel) return;

    botao.addEventListener('click', () => {
        painel.classList.toggle('hidden');
        painel.classList.toggle('flex');
    });

    // Fecha o menu ao clicar num link
    painel.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            painel.classList.add('hidden');
            painel.classList.remove('flex');
        });
    });

    // Fecha o menu ao clicar fora dele
    document.addEventListener('click', (e) => {
        if (!painel.classList.contains('hidden') &&
            !painel.contains(e.target) &&
            !botao.contains(e.target)) {
            painel.classList.add('hidden');
            painel.classList.remove('flex');
        }
    });
});
