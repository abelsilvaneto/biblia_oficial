const btnListar = document.getElementById('btn_listar')
const resposta = document.getElementById('resposta')

function formatarStatusEntrega(status) {
    const mapa = {
        'EM_PREPARACAO': { texto: 'Em Preparação', classe: 'estoque-baixo' },
        'EM_TRANSITO': { texto: 'Em Trânsito', classe: 'estoque-baixo' },
        'ENTREGUE': { texto: 'Entregue', classe: 'estoque-ok' },
        'CANCELADO': { texto: 'Cancelado', classe: 'estoque-esgotado' }
    }
    const info = mapa[String(status || '').toUpperCase()] || { texto: status || 'Aguardando Envio', classe: 'estoque-baixo' }
    return `<span class="estoque-tag ${info.classe}">${info.texto}</span>`
}

async function listarPedidosComEntregas() {
    try {
        const [resPedidos, resEntregas] = await Promise.all([
            fetch(`${API_URL}/pedidos`, {
                method: 'GET',
                headers: getHeaders(true)
            }),
            fetch(`${API_URL}/entregas`, {
                method: 'GET',
                headers: getHeaders(true)
            }).catch(() => null)
        ])

        const dadosPedidos = await resPedidos.json()

        if (!resPedidos.ok) {
            mostrarMensagem(resposta, dadosPedidos.message || 'Faça login para visualizar os pedidos.', true)
            return
        }

        const listaPedidos = Array.isArray(dadosPedidos) ? dadosPedidos : (dadosPedidos.dados || [])
        const mapaEntregas = {}

        if (resEntregas && resEntregas.ok) {
            const dadosEntregas = await resEntregas.json()
            const listaEntregas = Array.isArray(dadosEntregas) ? dadosEntregas : (dadosEntregas.dados || [])
            listaEntregas.forEach(ent => {
                mapaEntregas[Number(ent.idPedido)] = ent
            })
        }

        // Se não for admin, filtra apenas os pedidos do próprio usuário logado
        const idUsuarioLogado = obterIdUsuarioLogado()
        const admin = isUsuarioAdmin()
        const pedidosVisiveis = (!admin && idUsuarioLogado)
            ? listaPedidos.filter(p => Number(p.idUsuario) === Number(idUsuarioLogado))
            : listaPedidos

        if (pedidosVisiveis.length === 0) {
            resposta.innerHTML = '<p>Nenhum pedido encontrado.</p>'
            return
        }

        resposta.innerHTML = pedidosVisiveis.map(ped => {
            const entrega = mapaEntregas[Number(ped.codPedido)]
            const dataFormatada = ped.dataPedido
                ? new Date(ped.dataPedido).toLocaleString('pt-BR')
                : (ped.createdAt ? new Date(ped.createdAt).toLocaleString('pt-BR') : '—')

            return `
                <div class="card">
                    <p><strong>Pedido #${ped.codPedido}</strong></p>
                    <p><strong>Data:</strong> ${dataFormatada}</p>
                    <p><strong>Cliente (ID):</strong> ${ped.idUsuario}</p>
                    <p><strong>Valor Total:</strong> R$ ${Number(ped.valorTotal).toFixed(2)}</p>
                    <hr style="margin: 10px 0;">
                    <p><strong>Status da Entrega:</strong><br>${formatarStatusEntrega(entrega?.statusEntrega)}</p>
                    ${entrega ? `<p style="font-size: 0.84rem; margin-top: 6px;"><strong>Destino:</strong> ${entrega.rua}, ${entrega.numero} — ${entrega.cidade}/${entrega.estado}</p>` : ''}
                </div>
            `
        }).join('')
    } catch (err) {
        console.error(err)
        mostrarMensagem(resposta, 'Erro de conexão com o servidor.', true)
    }
}

if (btnListar) {
    btnListar.addEventListener('click', listarPedidosComEntregas)
}
document.addEventListener('DOMContentLoaded', listarPedidosComEntregas)
