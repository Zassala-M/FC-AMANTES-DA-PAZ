document.getElementById('login-form').addEventListener('submit', async function (e) {
    e.preventDefault();

    const errorBox = document.getElementById('login-error');
    errorBox.hidden = true;

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    try {
        const response = await fetch('api/login.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            errorBox.textContent = data.message || 'Credenciais inválidas.';
            errorBox.hidden = false;
            return;
        }

        // O servidor decide o nível de acesso (data.role) e cria a sessão.
        // Redireciona conforme o nível recebido.
        if (data.role === 'super_admin') {
            window.location.href = 'admin/adminGeral.html';
        } else if (data.role === 'editor') {
            window.location.href = 'admin/adminJogadores.html';
        } else {
            window.location.href = 'admin/adminGeral.html';
        }

    } catch (err) {
        errorBox.textContent = 'Erro de ligação ao servidor.';
        errorBox.hidden = false;
    }
});
