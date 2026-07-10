async function carregarSobre() {
    try {
        const response = await fetch('api/sobre.php');
        if (!response.ok) throw new Error('Resposta invalida da API');
        const dados = await response.json();

        document.getElementById('sobre-missao').textContent = dados.missao || 'Ainda por definir.';
        document.getElementById('sobre-historia').textContent = dados.historia || 'Ainda por definir.';

        const fundadoresEl = document.getElementById('sobre-fundadores');
        if (Array.isArray(dados.fundadores) && dados.fundadores.length > 0) {
            fundadoresEl.innerHTML = dados.fundadores
                .map(f => `<span class="badge-gold">${f.nome}</span>`)
                .join('');
        }
    } catch (err) {
        console.error('Erro ao carregar informacao sobre o clube:', err);
        document.getElementById('sobre-missao').textContent = 'Erro ao carregar. Verifica se a base de dados foi importada corretamente.';
        document.getElementById('sobre-historia').textContent = '';
    }
}

document.addEventListener('DOMContentLoaded', carregarSobre);
