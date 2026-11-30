const form = document.getElementById('form-consultar')
const resposta = document.getElementById('resposta')
let produtoConsultado = null

form.addEventListener('submit', async (e) => {
    e.preventDefault()

    const id = document.getElementById('id').value

    try {
        const res = await fetch(`${API_URL}/produto/${id}`, {
            method: 'GET',
            headers: getHeaders(true)
        })

        const dados = await res.json()

        if (!res.ok) {
            produtoConsultado = null
            mostrarMensagem(resposta, dados.message || 'Produto não encontrado.', true)
            return
        }

        produtoConsultado = dados

        resposta.innerHTML = `
            ${dados.imagemUrl ? `<img src="${dados.imagemUrl}" alt="${dados.titulo}" onerror="this.style.display='none'" style="max-width: 140px; border-radius: 6px; margin: 0 auto 12px; display: block;">` : ''}
            <p><strong>ID:</strong> ${dados.codProduto}</p>
            <p><strong>Título:</strong> ${dados.titulo}</p>
            <p><strong>Tradução:</strong> ${dados.traducao}</p>
            <p><strong>Preço:</strong> R$ ${Number(dados.preco).toFixed(2)}</p>
            <p><strong>Categoria (ID):</strong> ${dados.idCategoria}</p>
            <div class="card-compra-acoes">
                <input type="number" class="card-qtd-input" id="qtd-consulta" min="1" value="1" aria-label="Quantidade">
                <button type="button" class="btn btn-add-cart" id="btn-add-consulta">🛒 Adicionar ao Carrinho</button>
                <button type="button" class="btn btn-buy-now" id="btn-buy-consulta">⚡ Comprar Agora</button>
            </div>
        `
    } catch (err) {
        console.error(err)
        mostrarMensagem(resposta, 'Erro de conexão com o servidor.', true)
    }
})

resposta.addEventListener('click', (e) => {
    if (!produtoConsultado) return
    const campoQtd = document.getElementById('qtd-consulta')
    const qtd = campoQtd ? Math.max(1, Number(campoQtd.value) || 1) : 1

    if (e.target && e.target.id === 'btn-add-consulta') {
        adicionarAoCarrinho(produtoConsultado, qtd)
    } else if (e.target && e.target.id === 'btn-buy-consulta') {
        adicionarAoCarrinho(produtoConsultado, qtd, { silencioso: true })
        window.location.href = './carrinho.html'
    }
})
