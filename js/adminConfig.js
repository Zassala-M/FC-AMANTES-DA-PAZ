async function carregarConfiguracoes() {
    try {
        const [cfgRes, sobreRes] = await Promise.all([
            fetch('../api/configuracoes.php'),
            fetch('../api/sobre.php'),
        ]);
        const cfg = await cfgRes.json();
        const sobre = await sobreRes.json();

        for (const chave of ['nome_clube', 'logo', 'email_contacto', 'telefone', 'whatsapp', 'endereco', 'facebook', 'instagram']) {
            const el = document.getElementById(`cfg-${chave}`);
            if (el && cfg[chave] !== undefined) el.value = cfg[chave];
        }

        document.getElementById('cfg-missao').value = sobre.missao || '';
        document.getElementById('cfg-historia').value = sobre.historia || '';
        document.getElementById('cfg-fundadores').value = (sobre.fundadores || []).map(f => f.nome).join('\n');

    } catch (err) {
        mostrarToast('Erro ao carregar configurações.', true);
    }
}

async function guardarConfiguracoes(e) {
    e.preventDefault();

    const dados = Object.fromEntries(new FormData(e.target).entries());

    const configPayload = {
        nome_clube: dados.nome_clube,
        logo: dados.logo,
        email_contacto: dados.email_contacto,
        telefone: dados.telefone,
        whatsapp: dados.whatsapp,
        endereco: dados.endereco,
        facebook: dados.facebook,
        instagram: dados.instagram,
    };

    const sobrePayload = {
        missao: dados.missao,
        historia: dados.historia,
        fundadores: dados.fundadores.split('\n').map(n => n.trim()).filter(Boolean),
    };

    try {
        const [r1, r2] = await Promise.all([
            fetch('../api/configuracoes.php', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(configPayload),
            }),
            fetch('../api/sobre.php', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(sobrePayload),
            }),
        ]);

        const d1 = await r1.json();
        const d2 = await r2.json();

        if (d1.success && d2.success) {
            mostrarToast('Configurações guardadas com sucesso.');
        } else {
            mostrarToast('Erro ao guardar algumas configurações.', true);
        }

    } catch (err) {
        mostrarToast('Erro de ligação ao servidor.', true);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    carregarConfiguracoes();
    document.getElementById('form-configuracoes').addEventListener('submit', guardarConfiguracoes);
});
