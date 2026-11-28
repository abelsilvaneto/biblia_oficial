const form = document.getElementById('form-atualizar')
const resposta = document.getElementById('resposta')
const campoCep = document.getElementById('cep')

// Busca automática de endereço via ViaCEP ao sair do campo CEP
campoCep.addEventListener('blur', async () => {
    const cepLimpo = campoCep.value.replace(/\D/g, '')

    if (cepLimpo.length === 0) return

    if (cepLimpo.length !== 8) {
        mostrarMensagem(resposta, 'CEP inválido. Digite os 8 números do CEP.', true)
        return
    }

    try {
        const res = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`)
        const dadosCep = await res.json()

        if (dadosCep.erro) {
            mostrarMensagem(resposta, 'CEP não encontrado na base do ViaCEP.', true)
            return
        }

        document.getElementById('rua').value = dadosCep.logradouro || ''
        document.getElementById('bairro').value = dadosCep.bairro || ''
        document.getElementById('cidade').value = dadosCep.localidade || ''
        document.getElementById('estado').value = dadosCep.uf || ''
        resposta.innerHTML = ''
        document.getElementById('numero').focus()
    } catch (err) {
        console.error('Erro ao consultar ViaCEP:', err)
        mostrarMensagem(resposta, 'Erro ao buscar CEP automaticamente. Preencha manualmente.', true)
    }
})

form.addEventListener('submit', async (e) => {
    e.preventDefault()

    const id = document.getElementById('id').value
    const payload = {
        idPedido: Number(document.getElementById('IdPedido').value),
        cep: document.getElementById('cep').value,
        rua: document.getElementById('rua').value,
        numero: document.getElementById('numero').value,
        complemento: document.getElementById('complemento').value || null,
        bairro: document.getElementById('bairro').value,
        cidade: document.getElementById('cidade').value,
        estado: document.getElementById('estado').value.toUpperCase(),
        statusEntrega: document.getElementById('statusEntrega').value
    }

    try {
        const res = await fetch(`${API_URL}/entrega/${id}`, {
            method: 'PUT',
            headers: getHeaders(true),
            body: JSON.stringify(payload)
        })

        const dados = await res.json()

        if (!res.ok) {
            mostrarMensagem(resposta, dados.message || 'Erro ao atualizar entrega.', true)
            return
        }

        mostrarMensagem(resposta, dados.message)
        form.reset()
    } catch (err) {
        console.error(err)
        mostrarMensagem(resposta, 'Erro de conexão com o servidor.', true)
    }
})
