async function carregarContactos() {
    try {
        const response = await fetch('api/configuracoes.php');
        const cfg = await response.json();

        if (cfg.email_contacto) {
            document.getElementById('contacto-email-link').href = `mailto:${cfg.email_contacto}`;
            document.getElementById('contacto-email-texto').textContent = cfg.email_contacto;
        }
        if (cfg.telefone) {
            document.getElementById('contacto-tel-link').href = `tel:${cfg.telefone}`;
            document.getElementById('contacto-tel-texto').textContent = cfg.telefone;
        }
        if (cfg.whatsapp) {
            document.getElementById('contacto-whatsapp-link').href = `https://wa.me/${cfg.whatsapp}`;
            document.getElementById('contacto-whatsapp-texto').textContent = `+${cfg.whatsapp}`;
        }
        if (cfg.endereco) {
            document.getElementById('contacto-morada-texto').textContent = cfg.endereco;
        }
    } catch (err) {
        console.error('Erro ao carregar contactos:', err);
    }
}

document.addEventListener('DOMContentLoaded', carregarContactos);
