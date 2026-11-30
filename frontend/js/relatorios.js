const mensagemEl = document.getElementById('mensagem-relatorios')
const filtroAnoEl = document.getElementById('filtro-ano')
const filtroMetricaCatEl = document.getElementById('filtro-metrica-cat')
const btnAtualizarEl = document.getElementById('btn-atualizar-relatorios')
const btnToggleDemoEl = document.getElementById('btn-toggle-demo')

const kpiFaturamentoEl = document.getElementById('kpi-faturamento')
const kpiOrigemDadosEl = document.getElementById('kpi-origem-dados')
const kpiPedidosEl = document.getElementById('kpi-pedidos')
const kpiTicketEl = document.getElementById('kpi-ticket')
const kpiCategoriaLiderEl = document.getElementById('kpi-categoria-lider')
const kpiCategoriaLiderValorEl = document.getElementById('kpi-categoria-lider-valor')
const badgeMetricCatEl = document.getElementById('badge-metrica-cat')

let chartFaturamentoMensal = null
let chartVendasCategoria = null
let modoDemonstracao = false

let estadoDados = {
    pedidos: [],
    itensPedido: [],
    produtos: [],
    categorias: []
}

const NOMES_MESES = [
    'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
    'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
]

const PALETA_LIVRARIA = [
    '#7B2821', // Carmesim clássico
    '#B88E44', // Dourado antigo
    '#3F5243', // Verde oliva biblioteca
    '#2D211A', // Couro escuro
    '#9B5A2E', // Mogno
    '#5C6B73'  // Ardósia
]

function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    })
}

async function fetchJsonSeguro(endpoints) {
    for (const ep of endpoints) {
        try {
            const res = await fetch(`${API_URL}${ep}`, {
                method: 'GET',
                headers: getHeaders(true)
            })
            if (res.ok) {
                const json = await res.json()
                return Array.isArray(json) ? json : (json.dados || [])
            }
        } catch {
            // Tenta próximo endpoint alternativo
        }
    }
    return []
}

function gerarDadosDemonstracao() {
    const anoAtual = new Date().getFullYear()
    const categorias = [
        { codCategoria: 1, nome: 'Bíblias de Estudo' },
        { codCategoria: 2, nome: 'Devocionais e Femininas' },
        { codCategoria: 3, nome: 'Bíblias Infantis' },
        { codCategoria: 4, nome: 'Edições Clássicas e Históricas' }
    ]

    const produtos = [
        { codProduto: 1, titulo: 'Bíblia de Estudo de Genebra', preco: 189.90, idCategoria: 1 },
        { codProduto: 2, titulo: 'Bíblia de Estudo — Manuscritos Antigos', preco: 169.00, idCategoria: 1 },
        { codProduto: 3, titulo: 'Bíblia Devocional Iluminada', preco: 89.90, idCategoria: 2 },
        { codProduto: 4, titulo: 'Bíblia Ilustrada — Edição Clássica', preco: 64.90, idCategoria: 3 },
        { codProduto: 5, titulo: 'Bíblia Sagrada — Fac-símile de Gutenberg', preco: 149.90, idCategoria: 4 }
    ]

    const pedidos = [
        { codPedido: 101, dataPedido: `${anoAtual}-01-14T10:30:00`, valorTotal: 379.80 },
        { codPedido: 102, dataPedido: `${anoAtual}-02-19T15:10:00`, valorTotal: 258.90 },
        { codPedido: 103, dataPedido: `${anoAtual}-03-08T11:45:00`, valorTotal: 529.70 },
        { codPedido: 104, dataPedido: `${anoAtual}-04-22T17:20:00`, valorTotal: 448.80 },
        { codPedido: 105, dataPedido: `${anoAtual}-05-11T09:15:00`, valorTotal: 689.50 },
        { codPedido: 106, dataPedido: `${anoAtual}-06-27T14:00:00`, valorTotal: 819.40 }
    ]

    const itensPedido = [
        { idPedido: 101, idProduto: 1, quantidade: 2, precoUnitario: 189.90 },
        { idPedido: 102, idProduto: 2, quantidade: 1, precoUnitario: 169.00 },
        { idPedido: 102, idProduto: 3, quantidade: 1, precoUnitario: 89.90 },
        { idPedido: 103, idProduto: 1, quantidade: 2, precoUnitario: 189.90 },
        { idPedido: 103, idProduto: 5, quantidade: 1, precoUnitario: 149.90 },
        { idPedido: 104, idProduto: 3, quantidade: 3, precoUnitario: 89.90 },
        { idPedido: 104, idProduto: 4, quantidade: 2, precoUnitario: 64.90 },
        { idPedido: 105, idProduto: 1, quantidade: 2, precoUnitario: 189.90 },
        { idPedido: 105, idProduto: 5, quantidade: 2, precoUnitario: 149.90 },
        { idPedido: 106, idProduto: 2, quantidade: 3, precoUnitario: 169.00 },
        { idPedido: 106, idProduto: 4, quantidade: 4, precoUnitario: 64.90 }
    ]

    return { pedidos, itensPedido, produtos, categorias }
}

async function carregarDadosReais() {
    const token = localStorage.getItem('token')
    if (!token) {
        mostrarMensagem(
            mensagemEl,
            'Você está visualizando sem login ativo. Faça login na página inicial para carregar os pedidos protegidos do banco ou clique em "Simular Histórico (Demo)".',
            true
        )
    } else {
        mensagemEl.innerHTML = ''
    }

    const [pedidos, itensPedido, produtos, categorias] = await Promise.all([
        fetchJsonSeguro(['/pedidos']),
        fetchJsonSeguro(['/itemPedidos', '/item-pedidos', '/itensPedido']),
        fetchJsonSeguro(['/produtos']),
        fetchJsonSeguro(['/categorias'])
    ])

    estadoDados = { pedidos, itensPedido, produtos, categorias }
    popularFiltroAnos(pedidos)
    atualizarDashboard()
}

function extrairDataPedido(pedido) {
    const bruto = pedido.dataPedido || pedido.createdAt || pedido.data || new Date().toISOString()
    const dt = new Date(bruto)
    return Number.isNaN(dt.getTime()) ? new Date() : dt
}

function popularFiltroAnos(pedidos) {
    const valorAtual = filtroAnoEl.value
    const anosSet = new Set()

    pedidos.forEach(p => {
        anosSet.add(extrairDataPedido(p).getFullYear())
    })

    if (anosSet.size === 0) {
        anosSet.add(new Date().getFullYear())
    }

    const anosOrdenados = Array.from(anosSet).sort((a, b) => b - a)
    filtroAnoEl.innerHTML = '<option value="TODOS">Todos os Períodos</option>' +
        anosOrdenados.map(ano => `<option value="${ano}">${ano}</option>`).join('')

    if (anosOrdenados.map(String).includes(valorAtual)) {
        filtroAnoEl.value = valorAtual
    }
}

function processarRelatorios() {
    const anoFiltro = filtroAnoEl.value
    const { pedidos, itensPedido, produtos, categorias } = estadoDados

    // Filtra pedidos pelo ano selecionado
    const pedidosFiltrados = pedidos.filter(p => {
        if (anoFiltro === 'TODOS') return true
        return String(extrairDataPedido(p).getFullYear()) === String(anoFiltro)
    })

    const idsPedidosFiltrados = new Set(pedidosFiltrados.map(p => Number(p.codPedido)))

    // 1. Agrupamento para Relatório 1: Faturamento Mensal
    const mapaMensal = new Map()
    pedidosFiltrados.forEach(p => {
        const dt = extrairDataPedido(p)
        const ano = dt.getFullYear()
        const mes = dt.getMonth() // 0..11
        const chave = `${ano}-${String(mes + 1).padStart(2, '0')}`
        const rotulo = `${NOMES_MESES[mes]}/${String(ano).slice(-2)}`

        if (!mapaMensal.has(chave)) {
            mapaMensal.set(chave, { chave, rotulo, total: 0, qtdPedidos: 0 })
        }
        const reg = mapaMensal.get(chave)
        reg.total += Number(p.valorTotal || 0)
        reg.qtdPedidos += 1
    })

    const serieMensal = Array.from(mapaMensal.values()).sort((a, b) => a.chave.localeCompare(b.chave))

    // 2. Agrupamento para Relatório 2: Vendas por Categoria
    const mapaProduto = new Map()
    produtos.forEach(prod => {
        mapaProduto.set(Number(prod.codProduto), prod)
    })

    const mapaCategoria = new Map()
    categorias.forEach(cat => {
        mapaCategoria.set(Number(cat.codCategoria), {
            codCategoria: Number(cat.codCategoria),
            nome: cat.nome,
            receita: 0,
            quantidade: 0
        })
    })

    itensPedido.forEach(item => {
        const idPed = Number(item.idPedido)
        if (pedidos.length > 0 && !idsPedidosFiltrados.has(idPed)) return

        const prod = mapaProduto.get(Number(item.idProduto))
        const idCat = prod ? Number(prod.idCategoria) : 0
        const nomeCat = mapaCategoria.has(idCat)
            ? mapaCategoria.get(idCat).nome
            : (idCat ? `Categoria #${idCat}` : 'Outras Obras')

        if (!mapaCategoria.has(idCat)) {
            mapaCategoria.set(idCat, {
                codCategoria: idCat,
                nome: nomeCat,
                receita: 0,
                quantidade: 0
            })
        }

        const catReg = mapaCategoria.get(idCat)
        const qtd = Number(item.quantidade || 0)
        const preco = Number(item.precoUnitario || prod?.preco || 0)
        catReg.quantidade += qtd
        catReg.receita += qtd * preco
    })

    const serieCategorias = Array.from(mapaCategoria.values())
        .sort((a, b) => b.receita - a.receita)

    return {
        pedidosFiltrados,
        serieMensal,
        serieCategorias
    }
}

function renderizarGraficoFaturamentoMensal(serieMensal) {
    const ctx = document.getElementById('graficoFaturamentoMensal').getContext('2d')

    if (chartFaturamentoMensal) {
        chartFaturamentoMensal.destroy()
    }

    const labels = serieMensal.length > 0 ? serieMensal.map(m => m.rotulo) : ['Sem registros']
    const valores = serieMensal.length > 0 ? serieMensal.map(m => Number(m.total.toFixed(2))) : [0]

    chartFaturamentoMensal = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: [
                {
                    label: 'Faturamento Mensal (R$)',
                    data: valores,
                    borderColor: '#7B2821',
                    backgroundColor: 'rgba(184, 142, 68, 0.22)',
                    pointBackgroundColor: '#1E1611',
                    pointBorderColor: '#B88E44',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    borderWidth: 3,
                    tension: 0.32,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#241A13',
                        font: { family: "'Lora', Georgia, serif", size: 13, weight: '600' }
                    }
                },
                tooltip: {
                    backgroundColor: '#1E1611',
                    titleColor: '#DFC184',
                    bodyColor: '#FCF9F2',
                    borderColor: '#B88E44',
                    borderWidth: 1,
                    callbacks: {
                        label: (context) => ` Faturamento: ${formatarMoeda(context.parsed.y)}`
                    }
                }
            },
            scales: {
                x: {
                    ticks: { color: '#5C4B3E', font: { family: "'Lora', Georgia, serif" } },
                    grid: { color: 'rgba(221, 208, 186, 0.45)' }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: '#5C4B3E',
                        font: { family: "'Lora', Georgia, serif" },
                        callback: (value) => `R$ ${Number(value).toLocaleString('pt-BR')}`
                    },
                    grid: { color: 'rgba(221, 208, 186, 0.55)' }
                }
            }
        }
    })
}

function renderizarGraficoVendasCategoria(serieCategorias) {
    const ctx = document.getElementById('graficoVendasCategoria').getContext('2d')
    const metrica = filtroMetricaCatEl.value // 'receita' ou 'quantidade'

    if (chartVendasCategoria) {
        chartVendasCategoria.destroy()
    }

    const labels = serieCategorias.length > 0 ? serieCategorias.map(c => c.nome) : ['Sem categorias']
    const valores = serieCategorias.length > 0
        ? serieCategorias.map(c => metrica === 'receita' ? Number(c.receita.toFixed(2)) : c.quantidade)
        : [0]

    const cores = labels.map((_, idx) => PALETA_LIVRARIA[idx % PALETA_LIVRARIA.length])
    badgeMetricCatEl.textContent = metrica === 'receita' ? 'Receita (R$)' : 'Exemplares (un.)'

    chartVendasCategoria = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [
                {
                    label: metrica === 'receita' ? 'Vendas por Categoria (R$)' : 'Exemplares Vendidos (un.)',
                    data: valores,
                    backgroundColor: cores,
                    borderColor: '#1E1611',
                    borderWidth: 1,
                    borderRadius: 6,
                    maxBarThickness: 58
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: '#1E1611',
                    titleColor: '#DFC184',
                    bodyColor: '#FCF9F2',
                    borderColor: '#B88E44',
                    borderWidth: 1,
                    callbacks: {
                        label: (context) => {
                            const val = context.parsed.y
                            return metrica === 'receita'
                                ? ` Receita: ${formatarMoeda(val)}`
                                : ` Quantidade: ${val} exemplar(es)`
                        }
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: '#241A13',
                        font: { family: "'Lora', Georgia, serif", size: 12 }
                    },
                    grid: { display: false }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: '#5C4B3E',
                        font: { family: "'Lora', Georgia, serif" },
                        callback: (value) => metrica === 'receita'
                            ? `R$ ${Number(value).toLocaleString('pt-BR')}`
                            : `${value} un.`
                    },
                    grid: { color: 'rgba(221, 208, 186, 0.55)' }
                }
            }
        }
    })
}

function atualizarDashboard() {
    const { pedidosFiltrados, serieMensal, serieCategorias } = processarRelatorios()

    const totalFaturamento = pedidosFiltrados.reduce((acc, p) => acc + Number(p.valorTotal || 0), 0)
    const qtdPedidos = pedidosFiltrados.length
    const ticketMedio = qtdPedidos > 0 ? totalFaturamento / qtdPedidos : 0

    const categoriaLider = serieCategorias.length > 0 && serieCategorias[0].receita > 0
        ? serieCategorias[0]
        : null

    kpiFaturamentoEl.textContent = formatarMoeda(totalFaturamento)
    kpiOrigemDadosEl.textContent = modoDemonstracao ? 'Cenário simulado (Demo)' : 'Base de dados real'
    kpiPedidosEl.textContent = qtdPedidos
    kpiTicketEl.textContent = formatarMoeda(ticketMedio)

    if (categoriaLider) {
        kpiCategoriaLiderEl.textContent = categoriaLider.nome
        kpiCategoriaLiderValorEl.textContent = `${formatarMoeda(categoriaLider.receita)} (${categoriaLider.quantidade} un.)`
    } else {
        kpiCategoriaLiderEl.textContent = 'Sem vendas'
        kpiCategoriaLiderValorEl.textContent = 'R$ 0,00'
    }

    renderizarGraficoFaturamentoMensal(serieMensal)
    renderizarGraficoVendasCategoria(serieCategorias)
}

filtroAnoEl.addEventListener('change', atualizarDashboard)
filtroMetricaCatEl.addEventListener('change', atualizarDashboard)

btnAtualizarEl.addEventListener('click', async () => {
    modoDemonstracao = false
    btnToggleDemoEl.textContent = '📊 Simular Histórico (Demo)'
    await carregarDadosReais()
})

btnToggleDemoEl.addEventListener('click', async () => {
    modoDemonstracao = !modoDemonstracao
    if (modoDemonstracao) {
        estadoDados = gerarDadosDemonstracao()
        popularFiltroAnos(estadoDados.pedidos)
        btnToggleDemoEl.textContent = '↩ Voltar aos Dados Reais'
        mostrarMensagem(mensagemEl, 'Exibindo cenário demonstrativo de 6 meses para visualização dos gráficos.', false)
        atualizarDashboard()
    } else {
        btnToggleDemoEl.textContent = '📊 Simular Histórico (Demo)'
        await carregarDadosReais()
    }
})

document.addEventListener('DOMContentLoaded', carregarDadosReais)
