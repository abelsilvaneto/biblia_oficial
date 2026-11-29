const API_URL = 'http://localhost:3000'

// =========================================================
// DADOS DO RODAPÉ — Edite aqui com seus dados reais
// =========================================================
const CONTATO_RODAPE = {
    email: 'abel_silva-neto@estudante.sesisenai.org.br',
    githubUsuario: 'abelsilvaneto',
    githubUrl: 'https://github.com/abelsilvaneto',
    telefone: '(47) 9614-7194',
    telefoneHref: '+554796147194'
}

// =========================================================
// PÁGINAS EXCLUSIVAS DE ADMINISTRADOR (bloqueio de acesso direto)
// =========================================================
const PAGINAS_ADMIN = [
    'produto_cadastrar.html',
    'produto_atualizar.html',
    'produto_apagar.html',
    'categoria_cadastrar.html',
    'categoria_atualizar.html',
    'categoria_apagar.html',
    'estoque_cadastrar.html',
    'estoque_listar.html',
    'estoque_consultar.html',
    'estoque_atualizar.html',
    'estoque_apagar.html',
    'usuario_listar.html',
    'usuario_consultar.html',
    'usuario_atualizar.html',
    'usuario_apagar.html',
    'pedido_atualizar.html',
    'pedido_apagar.html',
    'item_pedido_atualizar.html',
    'item_pedido_apagar.html',
    'entrega_atualizar.html',
    'entrega_apagar.html'
]

function getHeaders(comAuth = true) {
    const headers = {
        'Content-Type': 'application/json'
    }

    if (comAuth) {
        const token = localStorage.getItem('token')
        if (token) {
            headers['Authorization'] = `Bearer ${token}`
        }
    }

    return headers
}

function mostrarMensagem(elemento, mensagem, erro = false) {
    elemento.innerHTML = `<div class="alerta ${erro ? 'alerta-erro' : 'alerta-sucesso'}">${mensagem}</div>`
}

// Decodifica o payload do token JWT (sem expor segredo) para ler tipo/role/perfil
function decodificarJwt(token) {
    try {
        const partes = token.split('.')
        if (partes.length !== 3) return null
        const base64 = partes[1].replace(/-/g, '+').replace(/_/g, '/')
        const jsonPayload = decodeURIComponent(
            atob(base64)
                .split('')
                .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        )
        return JSON.parse(jsonPayload)
    } catch {
        return null
    }
}

// Verifica se o usuário autenticado é ADMIN (via localStorage ou payload do JWT)
function isUsuarioAdmin() {
    const token = localStorage.getItem('token')
    if (!token) return false

    const valoresAdmin = ['admin', 'administrador', 'adm', 'true', '1']

    // 1. Checa chaves comuns no localStorage
    const chavesTipo = ['usuarioTipo', 'tipo', 'role', 'perfil', 'cargo', 'isAdmin', 'admin']
    for (const chave of chavesTipo) {
        const valor = localStorage.getItem(chave)
        if (valor && valoresAdmin.includes(String(valor).trim().toLowerCase())) {
            return true
        }
    }

    // 2. Checa objeto 'usuario' serializado no localStorage (caso exista)
    try {
        const usuarioObj = JSON.parse(localStorage.getItem('usuario') || 'null')
        if (usuarioObj) {
            const campo = usuarioObj.tipo || usuarioObj.role || usuarioObj.perfil || usuarioObj.cargo || usuarioObj.isAdmin
            if (campo !== undefined && valoresAdmin.includes(String(campo).trim().toLowerCase())) {
                return true
            }
        }
    } catch {
        // Ignora erro de parse
    }

    // 3. Checa payload do JWT
    const payload = decodificarJwt(token)
    if (payload) {
        const campoJwt = payload.tipo || payload.role || payload.perfil || payload.cargo || payload.isAdmin || payload.admin
        if (campoJwt !== undefined && valoresAdmin.includes(String(campoJwt).trim().toLowerCase())) {
            return true
        }
    }

    return false
}

// Aplica ou remove a classe .is-admin no body para exibir/ocultar funções de admin
function atualizarPermissoesAdmin() {
    const admin = isUsuarioAdmin()
    document.body.classList.toggle('is-admin', admin)

    // Atualiza indicador no cabeçalho se existir
    const pill = document.getElementById('header-user-pill')
    if (pill) {
        const token = localStorage.getItem('token')
        const nomeUsuario = localStorage.getItem('usuarioNome')
        if (token && admin) {
            pill.className = 'user-pill admin-pill'
            pill.textContent = `✦ ${nomeUsuario || 'Administrador'} (Admin)`
        } else if (token) {
            pill.className = 'user-pill online'
            pill.textContent = `● ${nomeUsuario || 'Leitor Autenticado'}`
        } else {
            pill.className = 'user-pill'
            pill.textContent = 'Visitante'
        }
    }

    return admin
}

// Bloqueia visualização de páginas administrativas para quem não é admin
function protegerPaginaAdmin() {
    const arquivoAtual = window.location.pathname.split('/').pop()
    if (PAGINAS_ADMIN.includes(arquivoAtual) && !isUsuarioAdmin()) {
        const main = document.querySelector('main')
        if (main) {
            main.innerHTML = `
                <section class="acesso-restrito-card">
                    <h2>Acesso Restrito</h2>
                    <p>Esta área é exclusiva para administradores da livraria. Faça login com uma conta de administrador para continuar.</p>
                    <a href="../index.html">← Voltar ao Início</a>
                </section>
            `
        }
    }
}

// Injeta o ícone (favicon) automaticamente em todas as páginas
function injetarFavicon() {
    if (document.querySelector('link[rel*="icon"]')) return
    const emSubpasta = window.location.pathname.includes('/html/')
    const caminhoIcone = emSubpasta ? '../img/favicon.png' : './img/favicon.png'

    const link = document.createElement('link')
    link.rel = 'icon'
    link.type = 'image/png'
    link.href = caminhoIcone
    document.head.appendChild(link)
}

// Injeta rodapé com E-mail, GitHub e Telefone em todas as páginas
function injetarRodape() {
    if (document.querySelector('footer.site-footer')) return

    const footer = document.createElement('footer')
    footer.className = 'site-footer'
    footer.innerHTML = `
        <div class="footer-inner">
            <div class="footer-brand">
                <strong>❧ O Saber</strong>
                <span>Curadoria literária e gestão de obras clássicas.</span>
            </div>
            <div class="footer-contacts">
                <a class="footer-contact-item" href="mailto:${CONTATO_RODAPE.email}">
                    <span class="footer-contact-label">E-mail</span>
                    <span>${CONTATO_RODAPE.email}</span>
                </a>
                <a class="footer-contact-item" href="${CONTATO_RODAPE.githubUrl}" target="_blank" rel="noopener noreferrer">
                    <span class="footer-contact-label">GitHub</span>
                    <span>@${CONTATO_RODAPE.githubUsuario}</span>
                </a>
                <a class="footer-contact-item" href="tel:${CONTATO_RODAPE.telefoneHref}">
                    <span class="footer-contact-label">Telefone</span>
                    <span>${CONTATO_RODAPE.telefone}</span>
                </a>
            </div>
        </div>
        <div class="footer-bottom">
            © ${new Date().getFullYear()} O Saber — Todos os direitos reservados.
        </div>
    `
    document.body.appendChild(footer)
}

// Inicialização automática em todas as páginas
document.addEventListener('DOMContentLoaded', () => {
    // 0. Garante o favicon em todas as páginas
    injetarFavicon()

    // 1. Injeta barra superior nas subpáginas (frontend/html/*.html)
    if (!document.querySelector('header')) {
        const header = document.createElement('header')
        header.className = 'topbar'
        header.innerHTML = `
            <div class="topbar-inner">
                <a href="../index.html" class="brand">
                    <span class="brand-badge"><img src="../img/favicon.png" alt="O Saber" class="brand-logo"></span>
                    <span>O Saber</span>
                </a>
                <div class="topbar-actions">
                    <span id="header-user-pill" class="user-pill">Visitante</span>
                    <a href="../index.html" class="nav-back-btn">← Início</a>
                </div>
            </div>
        `
        document.body.prepend(header)
    }

    // 2. Aplica controle de visibilidade de admin e protege subpáginas restritas
    atualizarPermissoesAdmin()
    protegerPaginaAdmin()

    // 3. Injeta o rodapé com e-mail, GitHub e telefone
    injetarRodape()

    // 4. Reage automaticamente quando login.js altera a sessão no index.html (sem precisar recarregar)
    const secaoLogado = document.getElementById('secao_usuario_logado')
    if (secaoLogado) {
        const observer = new MutationObserver(() => atualizarPermissoesAdmin())
        observer.observe(secaoLogado, { attributes: true, attributeFilter: ['style'] })
    }

    const btnLogout = document.getElementById('btn_logout')
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            setTimeout(atualizarPermissoesAdmin, 50)
        })
    }

    window.addEventListener('storage', atualizarPermissoesAdmin)
})
