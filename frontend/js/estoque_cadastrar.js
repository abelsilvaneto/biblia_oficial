const form = document.getElementById('form-estoque')
const resposta = document.getElementById('resposta')

form.addEventListener('submit', async (e) => {
    e.preventDefault()

    const payload = {
        idProduto: Number(document.getElementById('idProduto').value),
        quantidadeDisponivel: Number(document.getElementById('quantidadeDisponivel').value)
    }

    try {
        const res = await fetch(`${API_URL}/estoque`, {
            method: 'POST',
            headers: getHeaders(true),
            body: JSON.stringify(payload)
        })

        const dados = await res.json()

        if (!res.ok) {
            mostrarMensagem(resposta, dados.message || 'Erro ao cadastrar estoque.', true)
            return
        }

        mostrarMensagem(resposta, dados.message)
        form.reset()
    } catch (err) {
        console.error(err)
        mostrarMensagem(resposta, 'Erro de conexão com o servidor.', true)
    }
})
