const btnListar = document.getElementById('btn_listar')
const resposta = document.getElementById('resposta')
let produtosCarregados = []
let categoriasCarregadas = []
let mapaEstoqueGlobal = {}
let mapaCategoriasGlobal = {}

async function buscarMapaEstoque() {
    const token = localStorage.getItem('token')
    if (!token) return {}

    try {
        const res = await fetch(`${API_URL}/estoques`, {
            method: 'GET',
            headers: getHeaders(true)
        })
        if (!res.ok) return {}
        const lista = await res.json()
        const mapa = {}
        lista.forEach(est => {
            mapa[Number(est.idProduto)] = Number(est.quantidadeDisponivel)
        })
        return mapa
    } catch {
        return {}
    }
}

async function buscarCategoriasPublicas() {
    try {
        const res = await fetch(`${API_URL}/categorias`, {
            method: 'GET',
            headers: getHeaders(false)
        })
        if (!res.ok) return []
        const dados = await res.json()
        return Array.isArray(dados) ? dados : (dados.dados || [])
    } catch {
        return []
    }
}

function aplicarFiltrosCatalogo() {
    const campoTexto = document.getElementById('filtro-catalogo-texto')
    const selectCat = document.getElementById('filtro-catalogo-categoria')

    const termo = (campoTexto?.value || '').trim().toLowerCase()
    const catSelecionada = selectCat?.value || 'TODAS'

    const filtrados = produtosCarregados.filter(p => {
        const matchTexto = !termo ||
            String(p.titulo).toLowerCase().includes(termo) ||
            String(p.traducao || '').toLowerCase().includes(termo)

        const matchCategoria = catSelecionada === 'TODAS' ||
            String(p.idCategoria) === String(catSelecionada)

        return matchTexto && matchCategoria
    })

    renderizarCardsProdutos(filtrados)
}

function injetarBarraBusca() {
    let toolbar = document.getElementById('catalogo-toolbar')
    if (!toolbar) {
        toolbar = document.createElement('div')
        toolbar.id = 'catalogo-toolbar'
        toolbar.className = 'catalogo-toolbar'
        toolbar.innerHTML = `
            <input
                type="search"
                id="filtro-catalogo-texto"
                class="catalogo-busca-input"
                placeholder="Buscar obra por nome ou tradução (ex: Genebra, NVI, ARA)..."
            >
            <select id="filtro-catalogo-categoria" class="catalogo-busca-input" style="max-width: 260px; margin: 0;">
                <option value="TODAS">Todas as Categorias</option>
            </select>
        `
        resposta.parentNode.insertBefore(toolbar, resposta)

        document.getElementById('filtro-catalogo-texto').addEventListener('input', aplicarFiltrosCatalogo)
        document.getElementById('filtro-catalogo-categoria').addEventListener('change', aplicarFiltrosCatalogo)
    }

    const selectCat = document.getElementById('filtro-catalogo-categoria')
    if (selectCat) {
        const valorAtual = selectCat.value
        selectCat.innerHTML = '<option value="TODAS">Todas as Categorias</option>' +
            categoriasCarregadas.map(c => `<option value="${c.codCategoria}">${c.nome}</option>`).join('')
        if (valorAtual) selectCat.value = valorAtual
    }
}

function renderizarCardsProdutos(lista) {
    if (lista.length === 0) {
        resposta.innerHTML = '<p>Nenhuma obra encontrada para os critérios informados.</p>'
        return
    }

    resposta.innerHTML = lista.map(prod => {
        const idProd = Number(prod.codProduto)
        const temRegistroEstoque = Object.prototype.hasOwnProperty.call(mapaEstoqueGlobal, idProd)
        const qtdEstoque = temRegistroEstoque ? mapaEstoqueGlobal[idProd] : null
        const esgotado = temRegistroEstoque && qtdEstoque <= 0
        const nomeCategoria = mapaCategoriasGlobal[Number(prod.idCategoria)] || `Categoria #${prod.idCategoria}`

        let badgeEstoque = ''
        if (temRegistroEstoque) {
            if (esgotado) {
                badgeEstoque = `<span class="estoque-tag estoque-esgotado">Esgotado</span>`
            } else if (qtdEstoque <= 5) {
                badgeEstoque = `<span class="estoque-tag estoque-baixo">Últimas ${qtdEstoque} un.</span>`
            } else {
                badgeEstoque = `<span class="estoque-tag estoque-ok">${qtdEstoque} em estoque</span>`
            }
        }

        return `
            <div class="card">
                ${prod.imagemUrl ? `<img src="${prod.imagemUrl}" alt="${prod.titulo}" onerror="this.style.display='none'">` : ''}
                <p><strong>ID:</strong> ${prod.codProduto}</p>
                <p><strong>Título:</strong> ${prod.titulo}</p>
                <p><strong>Tradução:</strong> ${prod.traducao}</p>
                <p><strong>Preço:</strong> R$ ${Number(prod.preco).toFixed(2)}</p>
                <p><strong>Categoria:</strong> ${nomeCategoria}</p>
                ${badgeEstoque}
                <div class="card-compra-acoes">
                    <input
                        type="number"
                        class="card-qtd-input"
                        id="qtd-prod-${prod.codProduto}"
                        min="1"
                        ${temRegistroEstoque && qtdEstoque > 0 ? `max="${qtdEstoque}"` : ''}
                        value="1"
                        ${esgotado ? 'disabled' : ''}
                        aria-label="Quantidade"
                    >
                    <button
                        type="button"
                        class="btn btn-add-cart"
                        data-add-produto="${prod.codProduto}"
                        ${esgotado ? 'disabled' : ''}
                    >
                        ${esgotado ? 'Indisponível' : '🛒 Adicionar'}
                    </button>
                    <button
                        type="button"
                        class="btn btn-buy-now"
                        data-buy-now="${prod.codProduto}"
                        ${esgotado ? 'disabled' : ''}
                    >
                        ${esgotado ? 'Sem Estoque' : '⚡ Comprar Agora'}
                    </button>
                </div>
            </div>
        `
    }).join('')
}

async function carregarProdutos() {
    try {
        const [res, mapaEstoque, categorias] = await Promise.all([
            fetch(`${API_URL}/produtos`, {
                method: 'GET',
                headers: getHeaders(false)
            }),
            buscarMapaEstoque(),
            buscarCategoriasPublicas()
        ])

        const dados = await res.json()

        if (!res.ok) {
            mostrarMensagem(resposta, dados.message || 'Erro ao listar produtos.', true)
            return
        }

        produtosCarregados = dados
        mapaEstoqueGlobal = mapaEstoque
        categoriasCarregadas = categorias
        mapaCategoriasGlobal = {}
        categorias.forEach(c => {
            mapaCategoriasGlobal[Number(c.codCategoria)] = c.nome
        })

        injetarBarraBusca()
        aplicarFiltrosCatalogo()
    } catch (err) {
        console.error(err)
        mostrarMensagem(resposta, 'Erro de conexão com o servidor.', true)
    }
}

resposta.addEventListener('click', (e) => {
    const btnAdd = e.target.closest('[data-add-produto]')
    const btnBuyNow = e.target.closest('[data-buy-now]')
    const botao = btnAdd || btnBuyNow
    if (!botao) return

    const idProduto = Number(botao.getAttribute('data-add-produto') || botao.getAttribute('data-buy-now'))
    const produto = produtosCarregados.find(p => Number(p.codProduto) === idProduto)
    if (!produto) return

    const campoQtd = document.getElementById(`qtd-prod-${idProduto}`)
    const quantidade = campoQtd ? Math.max(1, Number(campoQtd.value) || 1) : 1
    const estoqueMax = Object.prototype.hasOwnProperty.call(mapaEstoqueGlobal, idProduto)
        ? mapaEstoqueGlobal[idProduto]
        : null

    if (btnBuyNow) {
        adicionarAoCarrinho(produto, quantidade, { silencioso: true, estoqueMax })
        window.location.href = './carrinho.html'
        return
    }

    adicionarAoCarrinho(produto, quantidade, { estoqueMax })
    if (campoQtd) campoQtd.value = 1
})

btnListar.addEventListener('click', carregarProdutos)
document.addEventListener('DOMContentLoaded', carregarProdutos)
