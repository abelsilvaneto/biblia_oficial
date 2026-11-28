const formLogin = document.getElementById('form-login')
const resposta = document.getElementById('resposta')
const secaoLogin = document.getElementById('secao_login')
const secaoUsuarioLogado = document.getElementById('secao_usuario_logado')
const mensagemBoasVindas = document.getElementById('mensagem_boas_vindas')
const btnLogout = document.getElementById('btn_logout')

function atualizarInterfaceLogin() {
    const token = localStorage.getItem('token')
    const nome = localStorage.getItem('usuarioNome')

    if (token && secaoLogin && secaoUsuarioLogado) {
        secaoLogin.style.display = 'none'
        secaoUsuarioLogado.style.display = 'block'
        if (mensagemBoasVindas) {
            mensagemBoasVindas.textContent = `Seja bem-vindo(a), ${nome || 'Usuário'}!`
        }
    } else if (secaoLogin && secaoUsuarioLogado) {
        secaoLogin.style.display = 'block'
        secaoUsuarioLogado.style.display = 'none'
    }
}

document.addEventListener('DOMContentLoaded', atualizarInterfaceLogin)

if (formLogin) {
    formLogin.addEventListener('submit', async (e) => {
        e.preventDefault()

        const email = document.getElementById('email').value
        const senha = document.getElementById('senha').value

        try {
            const res = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: getHeaders(false),
                body: JSON.stringify({ email, senha })
            })

            const dados = await res.json()

            if (!res.ok) {
                mostrarMensagem(resposta, dados.message || 'Erro ao fazer login.', true)
                return
            }

            localStorage.setItem('token', dados.token)
            localStorage.setItem('usuarioNome', dados.nome)
            mostrarMensagem(resposta, `${dados.message} Bem-vindo(a), ${dados.nome}!`)
            formLogin.reset()
            atualizarInterfaceLogin()
        } catch (err) {
            console.error(err)
            mostrarMensagem(resposta, 'Erro de conexão com o servidor.', true)
        }
    })
}

if (btnLogout) {
    btnLogout.addEventListener('click', () => {
        localStorage.removeItem('token')
        localStorage.removeItem('usuarioNome')
        if (resposta) resposta.innerHTML = ''
        atualizarInterfaceLogin()
    })
}
