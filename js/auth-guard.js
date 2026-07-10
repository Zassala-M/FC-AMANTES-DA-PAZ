(async function guardAdminPage() {
    try {
        const response = await fetch('../api/session.php', { credentials: 'same-origin' });
        if (!response.ok) {
            window.location.href = '../login.html';
            return;
        }
        const data = await response.json();
        if (!data.success) {
            window.location.href = '../login.html';
            return;
        }

        // Restringe paginas exclusivas de super_admin (ex: configuracoes gerais)
        const somenteSuperAdmin = document.body.dataset.role === 'super_admin';
        if (somenteSuperAdmin && data.user.role !== 'super_admin') {
            window.location.href = 'adminGeral.html';
        }
    } catch (err) {
        window.location.href = '../login.html';
    }
})();
