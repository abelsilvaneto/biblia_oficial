const formCadastrar = document.getElementById('form-cadastrar')
const resposta = document.getElementById('resposta')
const campoCpf = document.getElementById('cpf')
const campoCep = document.getElementById('cep')
const campoTelefone = document.getElementById('telefone')

// Máscara automática de CPF
if (campoCpf) {
    campoCpf.addEventListener('input', (e) => {
        e.target.value = formatarCPF(e.target.value)
    })
}

// Máscara automática de Telefone
if (campoTelefone) {
    campoTelefone.addEventListener('input', (e) => {
        const d = e.target.value.replace(/\D/g, '').slice(0, 11)
        if (d.length > 6) {
            e.target.value = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
        } else if (d.length > 2) {
            e.target.value = `(${d.slice(0, 2)}) ${d.slice(2)}`
        } else {
            e.target.value = d
        }
    })
}

// Autocompletar endereço via API ViaCEP
if (campoCep) {
    campoCep.addEventListener('input', (e) => {
        const digitos = e.target.value.replace(/\D/g, '').slice(0, 8)
        e.target.value = digitos.length > 5 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : digitos
    })

    campoCep.addEventListener('blur', async () => {
        const cepLimpo = campoCep.value.replace(/\D/g, '')
        if (cepLimpo.length === 0) return

        if (cepLimpo.length !== 8) {
            mostrarMensagem(resposta, 'CEP inválido. Informe os 8 dígitos do CEP.', true)
            return
        }

        try {
            const res = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`)
            const dadosCep = await res.json()

            if (dadosCep.erro) {
                mostrarMensagem(resposta, 'CEP não encontrado no ViaCEP.', true)
                return
            }

            document.getElementById('rua').value = dadosCep.logradouro || ''
            document.getElementById('bairro').value = dadosCep.bairro || ''
            document.getElementById('cidade').value = dadosCep.localidade || ''
            document.getElementById('estado').value = dadosCep.uf || ''
            resposta.innerHTML = ''
            document.getElementById('numero').focus()
        } catch (err) {
            console.error('Erro ViaCEP:', err)
            mostrarMensagem(resposta, 'Não foi possível consultar o ViaCEP no momento. Preencha manualmente.', true)
        }
    })
}

formCadastrar.addEventListener('submit', async (e) => {
    e.preventDefault()

    const cpfDigitado = campoCpf.value.trim()
    if (!validarCPFMatematicamente(cpfDigitado)) {
        mostrarMensagem(resposta, 'CPF inválido! Verifique os números digitados (falha na validação matemática dos dígitos verificadores).', true)
        campoCpf.focus()
        return
    }

    const payload = {
        nome: document.getElementById('nome').value.trim(),
        email: document.getElementById('email').value.trim(),
        cpf: cpfDigitado.replace(/\D/g, ''),
        telefone: campoTelefone ? campoTelefone.value.trim() : null,
        senha: document.getElementById('senha').value,
        cep: campoCep.value.trim(),
        rua: document.getElementById('rua').value.trim(),
        numero: document.getElementById('numero').value.trim(),
        complemento: document.getElementById('complemento').value.trim() || null,
        bairro: document.getElementById('bairro').value.trim(),
        cidade: document.getElementById('cidade').value.trim(),
        estado: document.getElementById('estado').value.trim().toUpperCase(),
        tipo: 'cliente'
    }

    try {
        // Tenta POST /usuarios (padrão REST do edital) e faz fallback para /usuario
        let res = await fetch(`${API_URL}/usuarios`, {
            method: 'POST',
            headers: getHeaders(false),
            body: JSON.stringify(payload)
        })

        if (res.status === 404) {
            res = await fetch(`${API_URL}/usuario`, {
                method: 'POST',
                headers: getHeaders(false),
                body: JSON.stringify(payload)
            })
        }

        const dados = await res.json()

        if (!res.ok) {
            mostrarMensagem(resposta, dados.message || 'Erro ao cadastrar usuário.', true)
            return
        }

        mostrarMensagem(
            resposta,
            `Conta criada com sucesso para <strong>${payload.nome}</strong>! <a href="../index.html" style="color: inherit; font-weight: 700; text-decoration: underline;">Clique aqui para fazer login</a>.`,
            false
        )
        formCadastrar.reset()
    } catch (err) {
        console.error(err)
        mostrarMensagem(resposta, 'Erro de conexão com o servidor.', true)
    }
})
