const API_URL = 'http://localhost:3000'
const CHAVE_CARRINHO = 'osaber_carrinho_v1'

// =========================================================
// DADOS DO RODAPÉ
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
    'relatorios.html',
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

// =========================================================
// VALIDAÇÃO MATEMÁTICA DE CPF (DÍGITOS VERIFICADORES REAIS)
// =========================================================
function validarCPFMatematicamente(cpfBruto) {
    const cpf = String(cpfBruto || '').replace(/\D/g, '')
    if (cpf.length !== 11) return false

    // Rejeita sequências repetidas conhecidas (ex: 111.111.111-11)
    if (/^(\d)\1{10}$/.test(cpf)) return false

    // Cálculo do 1º dígito verificador
    let soma = 0
    for (let i = 0; i < 9; i++) {
        soma += parseInt(cpf.charAt(i), 10) * (10 - i)
    }
    let resto = (soma * 10) % 11
    if (resto === 10 || resto === 11) resto = 0
    if (resto !== parseInt(cpf.charAt(9), 10)) return false

    // Cálculo do 2º dígito verificador
    soma = 0
    for (let i = 0; i < 10; i++) {
        soma += parseInt(cpf.charAt(i), 10) * (11 - i)
    }
    resto = (soma * 10) % 11
    if (resto === 10 || resto === 11) resto = 0
    if (resto !== parseInt(cpf.charAt(10), 10)) return false

    return true
}

function formatarCPF(valor) {
    const digitos = String(valor || '').replace(/\D/g, '').slice(0, 11)
    return digitos
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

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

function obterIdUsuarioLogado() {
    const token = localStorage.getItem('token')
    if (!token) return null
    const payload = decodificarJwt(token)
    return payload && payload.idUsuario ? Number(payload.idUsuario) : null
}

// =========================================================
// SISTEMA DE CARRINHO (100% FRONTEND VIA LOCALSTORAGE)
// =========================================================
function obterCarrinho() {
    try {
        const dados = JSON.parse(localStorage.getItem(CHAVE_CARRINHO) || '[]')
        return Array.isArray(dados) ? dados : []
    } catch {
        return []
    }
}

function salvarCarrinho(itens) {
    localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(itens))
    atualizarBadgeCarrinho()
    window.dispatchEvent(new CustomEvent('carrinhoAtualizado', { detail: itens }))
}

function contarItensCarrinho() {
    return obterCarrinho().reduce((total, item) => total + Number(item.quantidade || 0), 0)
}

function calcularTotalCarrinho() {
    return obterCarrinho().reduce((total, item) => total + (Number(item.preco) * Number(item.quantidade)), 0)
}

function adicionarAoCarrinho(produto, quantidade = 1, opcoes = {}) {
    const { silencioso = false, estoqueMax = null } = opcoes
    const qtd = Math.max(1, Number(quantidade) || 1)
    const carrinho = obterCarrinho()
    const idProd = Number(produto.codProduto)
    const existente = carrinho.find(item => Number(item.codProduto) === idProd)

    const limite = estoqueMax !== null ? Number(estoqueMax) : (existente?.estoqueMax ?? null)
    const qtdAtual = existente ? Number(existente.quantidade) : 0
    let novaQtd = qtdAtual + qtd

    if (limite !== null && limite >= 0 && novaQtd > limite) {
        novaQtd = limite
        if (novaQtd <= qtdAtual) {
            if (!silencioso) {
                mostrarToastCarrinho(`Limite de estoque atingido (${limite} un.) para "${produto.titulo}".`)
            }
            return false
        }
    }

    if (existente) {
        existente.quantidade = novaQtd
        existente.preco = Number(produto.preco)
        existente.titulo = produto.titulo
        existente.traducao = produto.traducao
        existente.imagemUrl = produto.imagemUrl || existente.imagemUrl || ''
        if (limite !== null) existente.estoqueMax = limite
    } else {
        carrinho.push({
            codProduto: idProd,
            titulo: produto.titulo,
            traducao: produto.traducao || '',
            preco: Number(produto.preco),
            imagemUrl: produto.imagemUrl || '',
            idCategoria: produto.idCategoria || null,
            estoqueMax: limite,
            quantidade: novaQtd
        })
    }

    salvarCarrinho(carrinho)
    if (!silencioso) {
        mostrarToastCarrinho(`"${produto.titulo}" (${qtd}x) adicionado ao carrinho!`)
    }
    return true
}

function alterarQuantidadeCarrinho(codProduto, delta) {
    const carrinho = obterCarrinho()
    const index = carrinho.findIndex(item => Number(item.codProduto) === Number(codProduto))
    if (index === -1) return

    const item = carrinho[index]
    const novaQtd = Number(item.quantidade) + Number(delta)

    if (novaQtd <= 0) {
        carrinho.splice(index, 1)
    } else if (item.estoqueMax !== null && item.estoqueMax !== undefined && novaQtd > Number(item.estoqueMax)) {
        mostrarToastCarrinho(`Máximo disponível em estoque: ${item.estoqueMax} unidade(s).`)
        return
    } else {
        item.quantidade = novaQtd
    }

    salvarCarrinho(carrinho)
}

function removerDoCarrinho(codProduto) {
    const filtrado = obterCarrinho().filter(item => Number(item.codProduto) !== Number(codProduto))
    salvarCarrinho(filtrado)
}

function limparCarrinho() {
    salvarCarrinho([])
}

function atualizarBadgeCarrinho() {
    const total = contarItensCarrinho()
    const badge = document.getElementById('cart-badge')
    if (badge) {
        badge.textContent = total
    }
    document.querySelectorAll('[data-cart-count]').forEach(el => {
        el.textContent = total
    })
}

function mostrarToastCarrinho(texto) {
    const anterior = document.querySelector('.cart-toast')
    if (anterior) anterior.remove()

    const emSubpasta = window.location.pathname.includes('/html/')
    const linkCarrinho = emSubpasta ? './carrinho.html' : './html/carrinho.html'

    const toast = document.createElement('div')
    toast.className = 'cart-toast'
    toast.innerHTML = `
        <span>${texto}</span>
        <a href="${linkCarrinho}">Ver Carrinho</a>
    `
    document.body.appendChild(toast)

    setTimeout(() => {
        if (toast.parentNode) toast.remove()
    }, 3500)
}

// =========================================================
// CONTROLE DE PERMISSÕES DE ADMINISTRADOR
// =========================================================
function isUsuarioAdmin() {
    const token = localStorage.getItem('token')
    if (!token) return false

    const valoresAdmin = ['admin', 'administrador', 'adm', 'true', '1']

    const chavesTipo = ['usuarioTipo', 'tipo', 'role', 'perfil', 'cargo', 'isAdmin', 'admin']
    for (const chave of chavesTipo) {
        const valor = localStorage.getItem(chave)
        if (valor && valoresAdmin.includes(String(valor).trim().toLowerCase())) {
            return true
        }
    }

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

    const payload = decodificarJwt(token)
    if (payload) {
        const campoJwt = payload.tipo || payload.role || payload.perfil || payload.cargo || payload.isAdmin || payload.admin
        if (campoJwt !== undefined && valoresAdmin.includes(String(campoJwt).trim().toLowerCase())) {
            return true
        }
    }

    return false
}

function atualizarPermissoesAdmin() {
    const admin = isUsuarioAdmin()
    document.body.classList.toggle('is-admin', admin)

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

document.addEventListener('DOMContentLoaded', () => {
    injetarFavicon()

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
                    <a href="./produto_listar.html" class="nav-back-btn">Catálogo</a>
                    <a href="./pedido_listar.html" class="nav-back-btn">Vendas</a>
                    <a href="./produto_cadastrar.html" class="nav-back-btn" data-admin-only="true">+ Obra</a>
                    <a href="./carrinho.html" id="header-cart-btn" class="nav-cart-btn">
                        🛒 Carrinho <span id="cart-badge" class="cart-badge">0</span>
                    </a>
                    <a href="../index.html" class="nav-back-btn">← Início</a>
                </div>
            </div>
        `
        document.body.prepend(header)
    }

    atualizarPermissoesAdmin()
    protegerPaginaAdmin()
    injetarRodape()
    atualizarBadgeCarrinho()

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

    window.addEventListener('storage', () => {
        atualizarPermissoesAdmin()
        atualizarBadgeCarrinho()
    })
})
