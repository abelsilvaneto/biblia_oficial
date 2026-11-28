const form = document.getElementById('form-produto')
const resposta = document.getElementById('resposta')

form.addEventListener('submit', async (e) => {
    e.preventDefault()

    const payload = {
        titulo: document.getElementById('titulo').value,
        traducao: document.getElementById('traducao').value,
        preco: Number(document.getElementById('preco').value),
        idCategoria: Number(document.getElementById('IdCategoria').value),
        imagemUrl: document.getElementById('imagem').value || null
    }

    try {
        const res = await fetch(`${API_URL}/produto`, {
            method: 'POST',
            headers: getHeaders(true),
            body: JSON.stringify(payload)
        })

        const dados = await res.json()

        if (!res.ok) {
            mostrarMensagem(resposta, dados.message || 'Erro ao cadastrar produto.', true)
            return
        }

        mostrarMensagem(resposta, dados.message)
        form.reset()
    } catch (err) {
        console.error(err)
        mostrarMensagem(resposta, 'Erro de conexão com o servidor.', true)
    }
})
