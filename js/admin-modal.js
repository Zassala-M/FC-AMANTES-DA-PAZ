function escapeAtributo(texto) {
    return String(texto).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

// Injeta o overlay do modal no DOM (uma vez)
function garantirModal() {
    if (document.getElementById('admin-modal-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'admin-modal-overlay';
    overlay.className = 'admin-modal-overlay';
    overlay.hidden = true;
    overlay.innerHTML = `
        <div class="admin-modal">
            <h2 id="admin-modal-titulo">Formulário</h2>
            <form id="admin-modal-form"></form>
        </div>
    `;
    document.body.appendChild(overlay);

    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) fecharModal();
    });
}

function fecharModal() {
    const overlay = document.getElementById('admin-modal-overlay');
    if (overlay) overlay.hidden = true;
}

// campos: [{ name, label, type: 'text'|'number'|'date'|'datetime-local'|'textarea'|'select'|'image', options?, required?, pasta? }]
// 'image': pasta define a subpasta de destino em /uploads/ ('jogadores' | 'premios' | 'galeria')
// valores: objeto com os valores atuais (edicao) ou {} (criacao)
// aoSubmeter: async (dadosFormulario) => {}
function abrirModal(titulo, campos, valores, aoSubmeter) {
    garantirModal();
    const overlay = document.getElementById('admin-modal-overlay');
    document.getElementById('admin-modal-titulo').textContent = titulo;

    let uploadsEmCurso = 0;

    const form = document.getElementById('admin-modal-form');
    form.innerHTML = campos.map(campo => {
        const valorAtual = valores[campo.name] ?? '';
        const req = campo.required ? 'required' : '';

        if (campo.type === 'image') {
            const temImagem = !!valorAtual;
            return `<div class="admin-field admin-field-image">
                <label>${campo.label}</label>
                <div class="admin-image-upload">
                    <div class="admin-image-preview" id="preview-${campo.name}">
                        ${temImagem
                            ? `<img src="${valorAtual}" alt="Pré-visualização">`
                            : `<span class="admin-image-placeholder">Sem imagem</span>`}
                    </div>
                    <div class="admin-image-controls">
                        <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp" id="file-${campo.name}" class="admin-image-file-input">
                        <input type="hidden" name="${campo.name}" value="${valorAtual}" id="hidden-${campo.name}">
                        <button type="button" class="admin-btn admin-image-btn" data-choose="${campo.name}">${temImagem ? 'Trocar imagem' : 'Escolher imagem'}</button>
                        ${temImagem ? `<button type="button" class="admin-btn admin-image-remove" data-remover="${campo.name}">Remover</button>` : ''}
                        <span class="admin-image-status" id="status-${campo.name}"></span>
                    </div>
                </div>
            </div>`;
        }
        if (campo.type === 'marcadores') {
            // valorAtual aqui é um array de {jogador_id, assistencia_id} (edição) ou [] (novo)
            const eventosIniciais = Array.isArray(valores[campo.name]) ? valores[campo.name] : [];
            return `<div class="admin-field admin-field-marcadores">
                <label>${campo.label}</label>
                <div class="admin-marcadores-contador" id="contador-${campo.name}">A carregar jogo…</div>
                <div class="admin-marcadores-lista" id="lista-${campo.name}"></div>
                <button type="button" class="admin-btn admin-marcadores-add" id="add-${campo.name}">+ Adicionar golo</button>
                <input type="hidden" name="${campo.name}" id="hidden-${campo.name}" value="${eventosIniciais.length ? escapeAtributo(JSON.stringify(eventosIniciais)) : '[]'}">
            </div>`;
        }
        if (campo.type === 'textarea') {
            return `<div class="admin-field"><label>${campo.label}</label>
                <textarea name="${campo.name}" ${req}>${valorAtual}</textarea></div>`;
        }
        if (campo.type === 'select') {
            const opts = campo.options.map(o =>
                `<option value="${o.value}" ${o.value === valorAtual ? 'selected' : ''}>${o.label}</option>`
            ).join('');
            return `<div class="admin-field"><label>${campo.label}</label>
                <select name="${campo.name}" ${req}>${opts}</select></div>`;
        }
        return `<div class="admin-field"><label>${campo.label}</label>
            <input type="${campo.type}" name="${campo.name}" value="${valorAtual}" ${req}></div>`;
    }).join('') + `
        <div class="admin-modal-actions">
            <button type="button" class="admin-btn" id="admin-modal-cancelar">Cancelar</button>
            <button type="submit" class="admin-btn admin-btn-primary" id="admin-modal-guardar">Guardar</button>
        </div>
    `;

    document.getElementById('admin-modal-cancelar').addEventListener('click', fecharModal);

    // Liga os campos de imagem: clique no botao aciona o input file escondido,
    // a selecao faz upload imediato para api/upload.php e guarda o caminho no input hidden.
    campos.filter(c => c.type === 'image').forEach(campo => {
        const fileInput = document.getElementById(`file-${campo.name}`);
        const hiddenInput = document.getElementById(`hidden-${campo.name}`);
        const preview = document.getElementById(`preview-${campo.name}`);
        const status = document.getElementById(`status-${campo.name}`);
        const botaoEscolher = form.querySelector(`[data-choose="${campo.name}"]`);
        let botaoRemover = form.querySelector(`[data-remover="${campo.name}"]`);

        botaoEscolher.addEventListener('click', () => fileInput.click());

        if (botaoRemover) {
            botaoRemover.addEventListener('click', () => {
                hiddenInput.value = '';
                preview.innerHTML = `<span class="admin-image-placeholder">Sem imagem</span>`;
                status.textContent = '';
                botaoRemover.remove();
                botaoEscolher.textContent = 'Escolher imagem';
            });
        }

        fileInput.addEventListener('change', async () => {
            const file = fileInput.files[0];
            if (!file) return;

            // Pre-visualizacao instantanea a partir do ficheiro local
            const leitorLocal = new FileReader();
            leitorLocal.onload = (e) => {
                preview.innerHTML = `<img src="${e.target.result}" alt="Pré-visualização">`;
            };
            leitorLocal.readAsDataURL(file);

            status.textContent = 'A enviar...';
            status.classList.remove('erro');
            uploadsEmCurso++;

            try {
                const formData = new FormData();
                formData.append('imagem', file);
                formData.append('pasta', campo.pasta || 'galeria');

                const response = await fetch('../api/upload.php', {
                    method: 'POST',
                    credentials: 'same-origin',
                    body: formData,
                });
                const resultado = await response.json();

                if (!resultado.success) {
                    status.textContent = resultado.message || 'Erro ao enviar imagem.';
                    status.classList.add('erro');
                } else {
                    hiddenInput.value = resultado.caminho;
                    status.textContent = '✓ Imagem enviada';
                    botaoEscolher.textContent = 'Trocar imagem';
                }
            } catch (err) {
                status.textContent = 'Erro de ligação ao enviar imagem.';
                status.classList.add('erro');
            } finally {
                uploadsEmCurso--;
            }
        });
    });

    // Liga os campos de marcadores de golos (jogador + assistência por golo).
    // campo.jogadores = lista de jogadores do plantel [{id, nome, numero}]
    // campo.jogos = lista de jogos [{id, casa_fora}] usada para saber de que lado
    // estão os golos da equipa (golos_casa ou golos_fora).
    campos.filter(c => c.type === 'marcadores').forEach(campo => {
        const hidden = document.getElementById(`hidden-${campo.name}`);
        const lista = document.getElementById(`lista-${campo.name}`);
        const contador = document.getElementById(`contador-${campo.name}`);
        const btnAdd = document.getElementById(`add-${campo.name}`);

        let eventos = [];
        try { eventos = JSON.parse(hidden.value) || []; } catch { eventos = []; }

        const campoJogo = form.querySelector('[name="jogo_id"]');
        const campoGolosCasa = form.querySelector('[name="golos_casa"]');
        const campoGolosFora = form.querySelector('[name="golos_fora"]');

        function alvoGolos() {
            const jogo = (campo.jogos || []).find(j => String(j.id) === String(campoJogo?.value));
            if (!jogo) return null;
            const casa = parseInt(campoGolosCasa?.value, 10) || 0;
            const fora = parseInt(campoGolosFora?.value, 10) || 0;
            return jogo.casa_fora === 'casa' ? casa : fora;
        }

        function opcoesJogadores(selecionadoId, excluirId) {
            const opts = (campo.jogadores || [])
                .filter(j => String(j.id) !== String(excluirId ?? ''))
                .map(j => `<option value="${j.id}" ${String(j.id) === String(selecionadoId) ? 'selected' : ''}>#${j.numero} ${j.nome}</option>`)
                .join('');
            return opts;
        }

        function renderizar() {
            lista.innerHTML = eventos.map((ev, i) => `
                <div class="admin-marcador-linha" data-linha="${i}">
                    <select class="admin-marcador-jogador" data-campo="jogador_id" data-linha="${i}">
                        <option value="">Sem marcador (autogolo)</option>
                        ${opcoesJogadores(ev.jogador_id)}
                    </select>
                    <select class="admin-marcador-assistencia" data-campo="assistencia_id" data-linha="${i}">
                        <option value="">Sem assistência</option>
                        ${opcoesJogadores(ev.assistencia_id, ev.jogador_id)}
                    </select>
                    <button type="button" class="admin-marcador-remover" data-remover-linha="${i}" title="Remover golo">×</button>
                </div>
            `).join('') || '<p class="admin-marcadores-vazio">Nenhum golo adicionado ainda.</p>';

            lista.querySelectorAll('select').forEach(sel => {
                sel.addEventListener('change', () => {
                    const linha = parseInt(sel.dataset.linha, 10);
                    const chave = sel.dataset.campo;
                    eventos[linha][chave] = sel.value || null;
                    hidden.value = JSON.stringify(eventos);
                    renderizar();
                    atualizarContador();
                });
            });
            lista.querySelectorAll('[data-remover-linha]').forEach(btn => {
                btn.addEventListener('click', () => {
                    eventos.splice(parseInt(btn.dataset.removerLinha, 10), 1);
                    hidden.value = JSON.stringify(eventos);
                    renderizar();
                    atualizarContador();
                });
            });
        }

        function atualizarContador() {
            const alvo = alvoGolos();
            if (alvo === null) {
                contador.textContent = 'Escolhe o jogo para começar a atribuir os golos.';
                contador.className = 'admin-marcadores-contador';
                return;
            }
            contador.textContent = `${eventos.length} de ${alvo} golo${alvo === 1 ? '' : 's'} atribuído${eventos.length === 1 ? '' : 's'}`;
            contador.className = 'admin-marcadores-contador ' + (eventos.length === alvo ? 'ok' : 'aviso');
        }

        btnAdd.addEventListener('click', () => {
            eventos.push({ jogador_id: null, assistencia_id: null });
            hidden.value = JSON.stringify(eventos);
            renderizar();
            atualizarContador();
        });

        [campoJogo, campoGolosCasa, campoGolosFora].forEach(el => {
            el?.addEventListener('input', atualizarContador);
            el?.addEventListener('change', atualizarContador);
        });

        renderizar();
        atualizarContador();
    });

    form.onsubmit = async (e) => {
        e.preventDefault();

        if (uploadsEmCurso > 0) {
            mostrarToast('Aguarda o envio da imagem terminar antes de guardar.', true);
            return;
        }

        for (const campo of campos.filter(c => c.type === 'marcadores')) {
            const contador = document.getElementById(`contador-${campo.name}`);
            if (contador && contador.classList.contains('aviso')) {
                mostrarToast('A soma dos golos atribuídos tem de corresponder aos golos da equipa.', true);
                return;
            }
        }

        const dados = Object.fromEntries(new FormData(form).entries());
        if (valores.id) dados.id = valores.id;
        await aoSubmeter(dados);
        fecharModal();
    };

    overlay.hidden = false;
}

function mostrarToast(mensagem, erro = false) {
    const toast = document.createElement('div');
    toast.className = 'admin-toast' + (erro ? ' error' : '');
    toast.textContent = mensagem;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

async function confirmarEliminar(mensagem = 'Tens a certeza que queres eliminar?') {
    return window.confirm(mensagem);
}
