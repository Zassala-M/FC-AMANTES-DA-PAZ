async function carregarUtilizadorAdmin() {
    try {
        const response = await fetch('../api/session.php', { credentials: 'same-origin' });
        const data = await response.json();

        if (!data.success) return;

        const nomeEl = document.getElementById('admin-nome');
        const roleEl = document.getElementById('admin-role');

        if (nomeEl) nomeEl.textContent = data.user.nome;
        if (roleEl) roleEl.textContent = data.user.role === 'super_admin' ? 'Super Admin' : 'Editor';

    } catch (err) {
        console.error('Erro ao obter dados da sessao:', err);
    }
}

function configurarLogout() {
    const btn = document.getElementById('btn-logout');
    if (!btn) return;

    btn.addEventListener('click', async () => {
        try {
            await fetch('../api/logout.php', { method: 'POST', credentials: 'same-origin' });
        } finally {
            window.location.href = '../login.html';
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    carregarUtilizadorAdmin();
    configurarLogout();
});
