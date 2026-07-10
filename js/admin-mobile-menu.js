document.addEventListener('DOMContentLoaded', () => {
    const botao = document.getElementById('mobile-sidebar-btn');
    const sidebar = document.getElementById('admin-sidebar');
    const backdrop = document.getElementById('admin-sidebar-backdrop');

    if (!botao || !sidebar) return;

    function abrirSidebar() {
        sidebar.classList.remove('-translate-x-full');
        if (backdrop) {
            backdrop.classList.remove('hidden');
            backdrop.classList.add('block');
        }
    }

    function fecharSidebar() {
        sidebar.classList.add('-translate-x-full');
        if (backdrop) {
            backdrop.classList.add('hidden');
            backdrop.classList.remove('block');
        }
    }

    botao.addEventListener('click', () => {
        if (sidebar.classList.contains('-translate-x-full')) {
            abrirSidebar();
        } else {
            fecharSidebar();
        }
    });

    if (backdrop) backdrop.addEventListener('click', fecharSidebar);

    // Fecha ao navegar para outra secao do admin
    sidebar.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', fecharSidebar);
    });
});
