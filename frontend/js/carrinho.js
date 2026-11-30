const listaCarrinhoEl = document.getElementById('lista-carrinho')
const acoesListaEl = document.getElementById('acoes-lista-carrinho')
const blocoCupomEl = document.getElementById('bloco-cupom')
const resumoQtdEl = document.getElementById('resumo-qtd')
const resumoSubtotalEl = document.getElementById('resumo-subtotal')
const resumoFreteNomeEl = document.getElementById('resumo-frete-nome')
const resumoFreteValorEl = document.getElementById('resumo-frete-valor')
const linhaDescontoCupomEl = document.getElementById('linha-desconto-cupom')
const resumoCupomNomeEl = document.getElementById('resumo-cupom-nome')
const resumoCupomValorEl = document.getElementById('resumo-cupom-valor')
const linhaDescontoPixEl = document.getElementById('linha-desconto-pix')
const resumoPixValorEl = document.getElementById('resumo-pix-valor')
const resumoValorEl = document.getElementById('resumo-valor')
const btnLimparCarrinho = document.getElementById('btn-limpar-carrinho')
const formCheckout = document.getElementById('form-checkout')
const btnFinalizarCompra = document.getElementById('btn-finalizar-compra')
const avisoLoginEl = document.getElementById('aviso-login-checkout')
const mensagemCheckoutEl = document.getElementById('mensagem-checkout')
const reciboContainerEl = document.getElementById('recibo-pedido-container')
const secaoCheckoutPrincipalEl = document.getElementById('secao-checkout-principal')
const campoCep = document.getElementById('cep')
const opcoesFreteEl = document.getElementById('opcoes-frete')
const pagamentoTabsEl = document.getElementById('pagamento-tabs')
const pagamentoDetalhesEl = document.getElementById('pagamento-detalhes')
const inputCupomEl = document.getElementById('input-cupom')
const btnAplicarCupom = document.getElementById('btn-aplicar-cupom')
const statusCupomEl = document.getElementById('status-cupom')
const freteProgressoTextoEl = document.getElementById('frete-progresso-texto')
const freteProgressoFillEl = document.getElementById('frete-progresso-fill')

const META_FRETE_GRATIS = 200.00
const CUPONS_VALIDOS = {
    'SABER10': { tipo: 'percentual', valor: 10, descricao: '10% de desconto nas obras' },
    'PRIMEIRACOMPRA': { tipo: 'fixo', valor: 15, descricao: 'R$ 15,00 de desconto' },
    'FRETEGRATIS': { tipo: 'frete', valor: 0, descricao: 'Frete PAC grátis' }
}

let cupomAplicado = null
let freteSelecionadoId = 'PAC'
let metodoPagamentoSelecionado = 'PIX'
let parcelasCartaoSelecionadas = 1

function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    })
}

function obterTabelaFretes(subtotal) {
    const uf = (document.getElementById('estado')?.value || '').trim().toUpperCase()
    const fatorRegiao = ['SC', 'PR', 'RS', 'SP'].includes(uf) ? 0 : 6.00
    const atingiuFreteGratis = subtotal >= META_FRETE_GRATIS || cupomAplicado === 'FRETEGRATIS'

    return [
        {
            id: 'PAC',
            nome: 'Envio Padrão (PAC)',
            prazo: uf ? '5 a 8 dias úteis' : 'Informe o CEP para prazo exato',
            valor: atingiuFreteGratis ? 0 : (14.90 + fatorRegiao)
        },
        {
            id: 'SEDEX',
            nome: 'Envio Expresso (SEDEX)',
            prazo: '2 a 3 dias úteis',
            valor: 26.90 + fatorRegiao
        },
        {
            id: 'RETIRADA',
            nome: 'Retirada na Livraria O Saber',
            prazo: 'Disponível em 24h úteis',
            valor: 0
        }
    ]
}

function calcularResumoFinanceiro() {
    const subtotal = calcularTotalCarrinho()
    const fretes = obterTabelaFretes(subtotal)
    const freteObj = fretes.find(f => f.id === freteSelecionadoId) || fretes[0]
    const valorFrete = subtotal > 0 ? freteObj.valor : 0

    let descontoCupom = 0
    if (cupomAplicado && CUPONS_VALIDOS[cupomAplicado] && subtotal > 0) {
        const regra = CUPONS_VALIDOS[cupomAplicado]
        if (regra.tipo === 'percentual') {
            descontoCupom = subtotal * (regra.valor / 100)
        } else if (regra.tipo === 'fixo') {
            descontoCupom = Math.min(subtotal, regra.valor)
        }
    }

    const baseComDesconto = Math.max(0, subtotal - descontoCupom)
    const descontoPix = (metodoPagamentoSelecionado === 'PIX' && subtotal > 0)
        ? baseComDesconto * 0.05
        : 0

    const totalFinal = Math.max(0, Number((baseComDesconto - descontoPix + valorFrete).toFixed(2)))

    return {
        subtotal,
        freteObj,
        valorFrete,
        descontoCupom,
        descontoPix,
        totalFinal
    }
}

function atualizarBarraFreteGratis(subtotal) {
    const percentual = Math.min(100, (subtotal / META_FRETE_GRATIS) * 100)
    freteProgressoFillEl.style.width = `${percentual}%`

    if (subtotal >= META_FRETE_GRATIS) {
        freteProgressoTextoEl.innerHTML = `🎉 <strong>Parabéns!</strong> Você ganhou <strong>Frete Grátis (PAC)</strong> nesta compra.`
    } else {
        const falta = META_FRETE_GRATIS - subtotal
        freteProgressoTextoEl.innerHTML = `Adicione mais <strong>${formatarMoeda(falta)}</strong> em obras para ganhar <strong>Frete Grátis (PAC)</strong>.`
    }
}

function renderizarOpcoesFrete(subtotal) {
    const fretes = obterTabelaFretes(subtotal)
    opcoesFreteEl.innerHTML = fretes.map(f => {
        const ativo = f.id === freteSelecionadoId
        return `
            <label class="opcao-card-radio ${ativo ? 'selecionado' : ''}">
                <div class="opcao-card-esquerda">
                    <input type="radio" name="modalidade_frete" value="${f.id}" ${ativo ? 'checked' : ''}>
                    <div>
                        <span class="opcao-card-titulo">${f.nome}</span>
                        <span class="opcao-card-desc">${f.prazo}</span>
                    </div>
                </div>
                <span class="opcao-card-valor">${f.valor === 0 ? 'Grátis' : formatarMoeda(f.valor)}</span>
            </label>
        `
    }).join('')
}

function renderizarDetalhesPagamento(totalFinal) {
    if (metodoPagamentoSelecionado === 'PIX') {
        pagamentoDetalhesEl.innerHTML = `
            <div class="pix-preview-box">
                <svg class="pix-qr-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                    <rect width="100" height="100" fill="#fff"/>
                    <rect x="8" y="8" width="26" height="26" fill="none" stroke="#1E1611" stroke-width="5"/>
                    <rect x="15" y="15" width="12" height="12" fill="#1E1611"/>
                    <rect x="66" y="8" width="26" height="26" fill="none" stroke="#1E1611" stroke-width="5"/>
                    <rect x="73" y="15" width="12" height="12" fill="#1E1611"/>
                    <rect x="8" y="66" width="26" height="26" fill="none" stroke="#1E1611" stroke-width="5"/>
                    <rect x="15" y="73" width="12" height="12" fill="#1E1611"/>
                    <rect x="44" y="14" width="10" height="10" fill="#1E1611"/>
                    <rect x="44" y="44" width="14" height="14" fill="#3F5243"/>
                    <rect x="66" y="46" width="10" height="10" fill="#1E1611"/>
                    <rect x="46" y="70" width="12" height="12" fill="#1E1611"/>
                    <rect x="70" y="68" width="18" height="18" fill="#1E1611"/>
                </svg>
                <div>
                    <strong>Pagamento Instantâneo via PIX</strong>
                    <p style="margin-top: 4px; color: var(--text-secondary);">
                        Aprovação imediata com <strong>5% de desconto</strong>. O código PIX Copia e Cola será gerado no comprovante logo após confirmar o pedido.
                    </p>
                </div>
            </div>
        `
        return
    }

    if (metodoPagamentoSelecionado === 'CARTAO') {
        const maxParcelas = Math.min(6, Math.max(1, Math.floor(totalFinal / 30) || 1))
        if (parcelasCartaoSelecionadas > maxParcelas) parcelasCartaoSelecionadas = 1

        let opcoesParcelas = ''
        for (let p = 1; p <= maxParcelas; p++) {
            const valorParcela = totalFinal / p
            opcoesParcelas += `<option value="${p}" ${parcelasCartaoSelecionadas === p ? 'selected' : ''}>${p}x de ${formatarMoeda(valorParcela)} sem juros</option>`
        }

        pagamentoDetalhesEl.innerHTML = `
            <label for="cartao-numero" style="margin-top: 0;">Número do Cartão</label>
            <input type="text" id="cartao-numero" maxlength="19" placeholder="0000 0000 0000 0000" required>

            <label for="cartao-nome">Nome Impresso no Cartão</label>
            <input type="text" id="cartao-nome" placeholder="COMO CONSTA NO CARTÃO" required>

            <div class="form-grid-2">
                <div>
                    <label for="cartao-validade">Validade (MM/AA)</label>
                    <input type="text" id="cartao-validade" maxlength="5" placeholder="12/30" required>
                </div>
                <div>
                    <label for="cartao-cvv">CVV</label>
                    <input type="text" id="cartao-cvv" maxlength="4" placeholder="123" required>
                </div>
            </div>

            <label for="cartao-parcelas">Parcelamento</label>
            <select id="cartao-parcelas">${opcoesParcelas}</select>
        `

        const numInput = document.getElementById('cartao-numero')
        if (numInput) {
            numInput.addEventListener('input', (e) => {
                const digitos = e.target.value.replace(/\D/g, '').slice(0, 16)
                e.target.value = digitos.replace(/(\d{4})(?=\d)/g, '$1 ')
            })
        }

        const valInput = document.getElementById('cartao-validade')
        if (valInput) {
            valInput.addEventListener('input', (e) => {
                const digitos = e.target.value.replace(/\D/g, '').slice(0, 4)
                e.target.value = digitos.length > 2 ? `${digitos.slice(0, 2)}/${digitos.slice(2)}` : digitos
            })
        }

        const parcSelect = document.getElementById('cartao-parcelas')
        if (parcSelect) {
            parcSelect.addEventListener('change', (e) => {
                parcelasCartaoSelecionadas = Number(e.target.value)
            })
        }
        return
    }

    pagamentoDetalhesEl.innerHTML = `
        <strong>Boleto Bancário Registrado</strong>
        <p style="margin-top: 4px; color: var(--text-secondary);">
            Vencimento em <strong>3 dias úteis</strong>. A linha digitável será exibida na confirmação do pedido e a compensação ocorre em até 1 dia útil após o pagamento.
        </p>
    `
}

function atualizarStatusLoginCheckout() {
    const idUsuario = obterIdUsuarioLogado()
    const carrinho = obterCarrinho()

    if (!idUsuario) {
        avisoLoginEl.style.display = 'block'
        btnFinalizarCompra.disabled = true
    } else {
        avisoLoginEl.style.display = 'none'
        btnFinalizarCompra.disabled = carrinho.length === 0
    }
}

function renderizarCarrinho() {
    const itens = obterCarrinho()
    const totalQtd = contarItensCarrinho()
    const resumo = calcularResumoFinanceiro()

    atualizarBarraFreteGratis(resumo.subtotal)
    renderizarOpcoesFrete(resumo.subtotal)
    renderizarDetalhesPagamento(resumo.totalFinal)

    resumoQtdEl.textContent = totalQtd
    resumoSubtotalEl.textContent = formatarMoeda(resumo.subtotal)
    resumoFreteNomeEl.textContent = resumo.freteObj.nome
    resumoFreteValorEl.textContent = resumo.valorFrete === 0 ? 'Grátis' : formatarMoeda(resumo.valorFrete)

    if (resumo.descontoCupom > 0) {
        linhaDescontoCupomEl.style.display = 'flex'
        resumoCupomNomeEl.textContent = cupomAplicado
        resumoCupomValorEl.textContent = `- ${formatarMoeda(resumo.descontoCupom)}`
    } else {
        linhaDescontoCupomEl.style.display = 'none'
    }

    if (resumo.descontoPix > 0) {
        linhaDescontoPixEl.style.display = 'flex'
        resumoPixValorEl.textContent = `- ${formatarMoeda(resumo.descontoPix)}`
    } else {
        linhaDescontoPixEl.style.display = 'none'
    }

    resumoValorEl.textContent = formatarMoeda(resumo.totalFinal)

    if (itens.length === 0) {
        listaCarrinhoEl.innerHTML = `
            <div class="carrinho-vazio">
                <p>Sua cesta literária está vazia no momento.</p>
                <a href="./produto_listar.html" class="btn" style="text-decoration: none;">
                    Explorar Catálogo de Obras
                </a>
            </div>
        `
        acoesListaEl.style.display = 'none'
        blocoCupomEl.style.display = 'none'
        btnFinalizarCompra.disabled = true
        atualizarStatusLoginCheckout()
        return
    }

    acoesListaEl.style.display = 'flex'
    blocoCupomEl.style.display = 'block'

    listaCarrinhoEl.innerHTML = itens.map(item => {
        const subtotal = Number(item.preco) * Number(item.quantidade)
        return `
            <div class="carrinho-item" data-id-produto="${item.codProduto}">
                <div class="carrinho-item-info">
                    ${item.imagemUrl ? `<img src="${item.imagemUrl}" alt="${item.titulo}" class="carrinho-item-img" onerror="this.style.display='none'">` : ''}
                    <div class="carrinho-item-detalhes">
                        <h3>${item.titulo}</h3>
                        <p>${item.traducao ? `${item.traducao} • ` : ''}Unitário: ${formatarMoeda(item.preco)}</p>
                    </div>
                </div>
                <div class="carrinho-item-controles">
                    <button type="button" class="btn btn-qtd" data-acao="diminuir" data-id="${item.codProduto}" title="Diminuir">−</button>
                    <span class="carrinho-qtd-valor">${item.quantidade}</span>
                    <button type="button" class="btn btn-qtd" data-acao="aumentar" data-id="${item.codProduto}" title="Aumentar">+</button>
                    <span class="carrinho-item-subtotal">${formatarMoeda(subtotal)}</span>
                    <button type="button" class="btn btn-remover-item" data-acao="remover" data-id="${item.codProduto}" title="Remover obra">Remover</button>
                </div>
            </div>
        `
    }).join('')

    atualizarStatusLoginCheckout()
}

// Eventos +, -, Remover
listaCarrinhoEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-acao]')
    if (!btn) return

    const acao = btn.getAttribute('data-acao')
    const id = Number(btn.getAttribute('data-id'))

    if (acao === 'aumentar') {
        alterarQuantidadeCarrinho(id, 1)
    } else if (acao === 'diminuir') {
        alterarQuantidadeCarrinho(id, -1)
    } else if (acao === 'remover') {
        removerDoCarrinho(id)
    }
})

// Esvaziar carrinho
if (btnLimparCarrinho) {
    btnLimparCarrinho.addEventListener('click', () => {
        limparCarrinho()
        cupomAplicado = null
        mensagemCheckoutEl.innerHTML = ''
    })
}

// Aplicar Cupom
if (btnAplicarCupom) {
    btnAplicarCupom.addEventListener('click', () => {
        const codigo = inputCupomEl.value.trim().toUpperCase()
        if (!codigo) {
            cupomAplicado = null
            statusCupomEl.innerHTML = 'Digite um código de cupom válido.'
            renderizarCarrinho()
            return
        }

        if (CUPONS_VALIDOS[codigo]) {
            cupomAplicado = codigo
            statusCupomEl.innerHTML = `<span style="color: var(--olive); font-weight: 700;">✓ Cupom "${codigo}" aplicado (${CUPONS_VALIDOS[codigo].descricao})!</span>`
            renderizarCarrinho()
        } else {
            cupomAplicado = null
            statusCupomEl.innerHTML = `<span style="color: var(--crimson); font-weight: 700;">✕ Cupom "${codigo}" inválido ou expirado.</span>`
            renderizarCarrinho()
        }
    })
}

// Troca de modalidade de frete
opcoesFreteEl.addEventListener('change', (e) => {
    if (e.target && e.target.name === 'modalidade_frete') {
        freteSelecionadoId = e.target.value
        renderizarCarrinho()
    }
})

// Troca de aba de pagamento
pagamentoTabsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-metodo]')
    if (!btn) return

    metodoPagamentoSelecionado = btn.getAttribute('data-metodo')
    pagamentoTabsEl.querySelectorAll('.pagamento-tab-btn').forEach(b => b.classList.remove('ativo'))
    btn.classList.add('ativo')
    renderizarCarrinho()
})

// Busca automática via ViaCEP + recálculo de frete por UF
if (campoCep) {
    campoCep.addEventListener('input', (e) => {
        const digitos = e.target.value.replace(/\D/g, '').slice(0, 8)
        e.target.value = digitos.length > 5 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : digitos
    })

    campoCep.addEventListener('blur', async () => {
        const cepLimpo = campoCep.value.replace(/\D/g, '')
        if (cepLimpo.length === 0) return

        if (cepLimpo.length !== 8) {
            mostrarMensagem(mensagemCheckoutEl, 'CEP inválido. Digite os 8 números do CEP.', true)
            return
        }

        try {
            const res = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`)
            const dadosCep = await res.json()

            if (dadosCep.erro) {
                mostrarMensagem(mensagemCheckoutEl, 'CEP não encontrado na base do ViaCEP.', true)
                return
            }

            document.getElementById('rua').value = dadosCep.logradouro || ''
            document.getElementById('bairro').value = dadosCep.bairro || ''
            document.getElementById('cidade').value = dadosCep.localidade || ''
            document.getElementById('estado').value = dadosCep.uf || ''
            mensagemCheckoutEl.innerHTML = ''
            renderizarCarrinho()
            document.getElementById('numero').focus()
        } catch (err) {
            console.error('Erro ao consultar ViaCEP:', err)
            mostrarMensagem(mensagemCheckoutEl, 'Não foi possível consultar o CEP automaticamente. Preencha o endereço manualmente.', true)
        }
    })
}

document.getElementById('estado')?.addEventListener('change', renderizarCarrinho)

function gerarReciboHtml(dados) {
    const {
        codPedido,
        codigoRastreio,
        dataHora,
        itens,
        resumo,
        endereco,
        metodoPagamento,
        parcelas
    } = dados

    let blocoPagamento = ''
    if (metodoPagamento === 'PIX') {
        const chavePix = `00020126580014BR.GOV.BCB.PIX0136osaber-livraria-${codPedido}@pix.com.br5204000053039865406${resumo.totalFinal.toFixed(2)}5802BR5915LIVRARIA OSABER6007TIJUCAS62070503***6304A1B2`
        blocoPagamento = `
            <p><strong>Forma de Pagamento:</strong> PIX (5% de desconto aplicado)</p>
            <div class="recibo-codigo-pagamento">
                <strong>PIX Copia e Cola:</strong><br>${chavePix}
            </div>
        `
    } else if (metodoPagamento === 'CARTAO') {
        blocoPagamento = `
            <p><strong>Forma de Pagamento:</strong> Cartão de Crédito (${parcelas}x de ${formatarMoeda(resumo.totalFinal / parcelas)} sem juros) — <em>Aprovado</em></p>
        `
    } else {
        const linhaBoleto = `34191.79001 01043.510047 91020.150008 8 ${String(codPedido).padStart(4, '0')}0000${Math.round(resumo.totalFinal * 100)}`
        blocoPagamento = `
            <p><strong>Forma de Pagamento:</strong> Boleto Bancário (Vencimento em 3 dias úteis)</p>
            <div class="recibo-codigo-pagamento">
                <strong>Linha Digitável:</strong><br>${linhaBoleto}
            </div>
        `
    }

    const linhasItens = itens.map(item => `
        <div class="resumo-linha">
            <span>${item.quantidade}x ${item.titulo}</span>
            <strong>${formatarMoeda(Number(item.preco) * Number(item.quantidade))}</strong>
        </div>
    `).join('')

    return `
        <div class="recibo-pedido-card">
            <div class="recibo-cabecalho">
                <div>
                    <span class="recibo-selo">✓ Pedido Confirmado</span>
                    <h2 style="margin-top: 8px;">Pedido #${codPedido}</h2>
                    <p style="font-size: 0.85rem; color: var(--text-secondary);">Realizado em ${dataHora}</p>
                </div>
                <div style="text-align: right;">
                    <span style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase;">Código de Rastreio</span><br>
                    <strong style="font-family: monospace; font-size: 1.05rem; color: var(--crimson);">${codigoRastreio}</strong>
                </div>
            </div>

            <div class="recibo-grid-info">
                <div>
                    <strong>Destinatário &amp; Entrega</strong>
                    <p>${endereco.rua}, ${endereco.numero}${endereco.complemento ? ` - ${endereco.complemento}` : ''}</p>
                    <p>${endereco.bairro} — ${endereco.cidade}/${endereco.estado}</p>
                    <p>CEP: ${endereco.cep} • ${resumo.freteObj.nome}</p>
                </div>
                <div>
                    <strong>Pagamento &amp; Status</strong>
                    ${blocoPagamento}
                    <p><strong>Status Logístico:</strong> Em Preparação</p>
                </div>
            </div>

            <div>
                <strong>Obras Adquiridas</strong>
                <div style="margin-top: 8px; padding: 10px 14px; background: var(--bg-surface-alt); border-radius: 6px;">
                    ${linhasItens}
                    <hr style="margin: 10px 0;">
                    <div class="resumo-linha">
                        <span>Frete (${resumo.freteObj.nome}):</span>
                        <span>${resumo.valorFrete === 0 ? 'Grátis' : formatarMoeda(resumo.valorFrete)}</span>
                    </div>
                    ${resumo.descontoCupom > 0 ? `<div class="resumo-linha desconto"><span>Cupom (${cupomAplicado}):</span><span>- ${formatarMoeda(resumo.descontoCupom)}</span></div>` : ''}
                    ${resumo.descontoPix > 0 ? `<div class="resumo-linha desconto"><span>Desconto PIX:</span><span>- ${formatarMoeda(resumo.descontoPix)}</span></div>` : ''}
                    <div class="resumo-total" style="margin-bottom: 0; border-bottom: none;">
                        <span>Total Pago:</span>
                        <span>${formatarMoeda(resumo.totalFinal)}</span>
                    </div>
                </div>
            </div>

            <div class="recibo-acoes">
                <button type="button" class="btn" onclick="window.print()">🖨️ Imprimir Comprovante</button>
                <a href="./pedido_listar.html" class="nav-back-btn" style="background-color: var(--bg-header); color: var(--gold-light); padding: 12px 18px;">
                    Acompanhar Meus Pedidos
                </a>
                <a href="./produto_listar.html" class="nav-back-btn" style="padding: 12px 18px; color: var(--text-primary);">
                    Voltar ao Catálogo
                </a>
            </div>
        </div>
    `
}

// Finalização Autêntica do Pedido
formCheckout.addEventListener('submit', async (e) => {
    e.preventDefault()

    const idUsuario = obterIdUsuarioLogado()
    if (!idUsuario) {
        mostrarMensagem(mensagemCheckoutEl, 'Sessão inválida ou expirada. Faça login novamente antes de finalizar o pedido.', true)
        return
    }

    const itens = obterCarrinho()
    if (itens.length === 0) {
        mostrarMensagem(mensagemCheckoutEl, 'Adicione pelo menos uma obra ao carrinho antes de finalizar.', true)
        return
    }

    if (metodoPagamentoSelecionado === 'CARTAO') {
        const numCartao = (document.getElementById('cartao-numero')?.value || '').replace(/\D/g, '')
        const cvv = (document.getElementById('cartao-cvv')?.value || '').replace(/\D/g, '')
        if (numCartao.length < 13 || cvv.length < 3) {
            mostrarMensagem(mensagemCheckoutEl, 'Verifique os dados do cartão de crédito informados.', true)
            return
        }
    }

    const resumo = calcularResumoFinanceiro()
    const enderecoPayload = {
        cep: document.getElementById('cep').value.trim(),
        rua: document.getElementById('rua').value.trim(),
        numero: document.getElementById('numero').value.trim(),
        complemento: document.getElementById('complemento').value.trim() || null,
        bairro: document.getElementById('bairro').value.trim(),
        cidade: document.getElementById('cidade').value.trim(),
        estado: document.getElementById('estado').value.trim().toUpperCase(),
        statusEntrega: 'EM_PREPARACAO'
    }

    btnFinalizarCompra.disabled = true
    const textoOriginalBtn = btnFinalizarCompra.textContent
    btnFinalizarCompra.textContent = 'Validando estoque e processando...'

    try {
        // 0. Validação real de estoque no servidor antes de criar o pedido
        let listaEstoques = []
        try {
            const resEstoques = await fetch(`${API_URL}/estoques`, {
                method: 'GET',
                headers: getHeaders(true)
            })
            if (resEstoques.ok) {
                listaEstoques = await resEstoques.json()
                for (const item of itens) {
                    const reg = listaEstoques.find(est => Number(est.idProduto) === Number(item.codProduto))
                    if (reg && Number(reg.quantidadeDisponivel) < Number(item.quantidade)) {
                        throw new Error(`Estoque insuficiente para "${item.titulo}". Disponível: ${reg.quantidadeDisponivel} unidade(s).`)
                    }
                }
            }
        } catch (errValidacao) {
            if (errValidacao.message.includes('Estoque insuficiente')) {
                throw errValidacao
            }
        }

        // 1. Cria o Pedido (POST /pedido)
        const resPedido = await fetch(`${API_URL}/pedido`, {
            method: 'POST',
            headers: getHeaders(true),
            body: JSON.stringify({
                idUsuario,
                valorTotal: resumo.totalFinal
            })
        })
        const dadosPedido = await resPedido.json()

        if (!resPedido.ok || !dadosPedido.dados) {
            throw new Error(dadosPedido.message || 'Erro ao registrar o pedido.')
        }

        const codPedido = dadosPedido.dados.codPedido

        // 2. Cadastra cada Item do Pedido (POST /itemPedido)
        for (const item of itens) {
            const resItem = await fetch(`${API_URL}/itemPedido`, {
                method: 'POST',
                headers: getHeaders(true),
                body: JSON.stringify({
                    idPedido: codPedido,
                    idProduto: Number(item.codProduto),
                    quantidade: Number(item.quantidade),
                    precoUnitario: Number(item.preco)
                })
            })

            if (!resItem.ok) {
                const erroItem = await resItem.json()
                throw new Error(erroItem.message || `Erro ao registrar o item "${item.titulo}" no pedido.`)
            }
        }

        // 3. Cadastra o Endereço de Entrega (POST /entrega)
        const resEntrega = await fetch(`${API_URL}/entrega`, {
            method: 'POST',
            headers: getHeaders(true),
            body: JSON.stringify({
                idPedido: codPedido,
                ...enderecoPayload
            })
        })
        const dadosEntrega = await resEntrega.json()

        if (!resEntrega.ok) {
            throw new Error(dadosEntrega.message || 'Pedido criado, mas houve erro ao salvar o endereço de entrega.')
        }

        // 4. Abate o estoque disponível (PUT /estoque/:id)
        if (listaEstoques.length > 0) {
            for (const item of itens) {
                const regEstoque = listaEstoques.find(est => Number(est.idProduto) === Number(item.codProduto))
                if (regEstoque) {
                    const novaQtd = Math.max(0, Number(regEstoque.quantidadeDisponivel) - Number(item.quantidade))
                    await fetch(`${API_URL}/estoque/${regEstoque.codEstoque}`, {
                        method: 'PUT',
                        headers: getHeaders(true),
                        body: JSON.stringify({
                            idProduto: Number(item.codProduto),
                            quantidadeDisponivel: novaQtd
                        })
                    })
                }
            }
        }

        // 5. Gera o comprovante autêntico e limpa o carrinho
        const codigoRastreio = `OSB${String(codPedido).padStart(4, '0')}${Math.floor(10000 + Math.random() * 90000)}BR`
        const dataHora = new Date().toLocaleString('pt-BR')

        reciboContainerEl.innerHTML = gerarReciboHtml({
            codPedido,
            codigoRastreio,
            dataHora,
            itens: [...itens],
            resumo,
            endereco: enderecoPayload,
            metodoPagamento: metodoPagamentoSelecionado,
            parcelas: parcelasCartaoSelecionadas
        })

        secaoCheckoutPrincipalEl.style.display = 'none'
        mensagemCheckoutEl.innerHTML = ''
        limparCarrinho()
        cupomAplicado = null
        formCheckout.reset()
        window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
        console.error(err)
        mostrarMensagem(mensagemCheckoutEl, err.message || 'Erro ao finalizar o pedido.', true)
    } finally {
        btnFinalizarCompra.textContent = textoOriginalBtn
        atualizarStatusLoginCheckout()
    }
})

window.addEventListener('carrinhoAtualizado', renderizarCarrinho)
window.addEventListener('storage', renderizarCarrinho)
document.addEventListener('DOMContentLoaded', renderizarCarrinho)
