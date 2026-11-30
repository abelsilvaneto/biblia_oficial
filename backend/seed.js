const conn = require('./db/conn')
const { Categoria, Produto, Estoque } = require('./models/rel')

async function popularProdutos() {
    try {
        await conn.authenticate()
        console.log('Conectado ao banco de dados com sucesso!')

        const categoriasIniciais = [
            {
                nome: 'Bíblias de Estudo',
                descricao: 'Contém notas explicativas, mapas, concordância e artigos teológicos.'
            },
            {
                nome: 'Devocionais e Femininas',
                descricao: 'Bíblias com plano de leitura diária e edições especiais.'
            },
            {
                nome: 'Bíblias Infantis',
                descricao: 'Linguagem simplificada e ilustrações clássicas para crianças.'
            },
            {
                nome: 'Edições Clássicas e Históricas',
                descricao: 'Traduções tradicionais, capas de luxo e fac-símiles históricos.'
            }
        ]

        let categorias = await Categoria.findAll()
        if (categorias.length === 0) {
            categorias = await Categoria.bulkCreate(categoriasIniciais)
            console.log(`${categorias.length} categorias cadastradas!`)
        }

        const idCat1 = categorias[0]?.codCategoria || 1
        const idCat2 = categorias[1]?.codCategoria || idCat1
        const idCat3 = categorias[2]?.codCategoria || idCat1
        const idCat4 = categorias[3]?.codCategoria || idCat1

        // Caminhos relativos locais dentro de frontend/img/capas/ (funcionam em produto_listar.html, produto_consultar.html e carrinho.html)
        const listaProdutos = [
            {
                titulo: 'Bíblia de Estudo de Genebra',
                traducao: 'ARA (Almeida Revista e Atualizada)',
                preco: 189.90,
                imagemUrl: '../img/capas/biblia-genebra.svg',
                idCategoria: idCat1
            },
            {
                titulo: 'Bíblia de Estudo — Manuscritos Antigos',
                traducao: 'NVI (Nova Versão Internacional)',
                preco: 169.00,
                imagemUrl: '../img/capas/biblia-manuscritos.svg',
                idCategoria: idCat1
            },
            {
                titulo: 'Bíblia de Estudo Clássica Comentada',
                traducao: 'ARA (Almeida Revista e Atualizada)',
                preco: 219.90,
                imagemUrl: '../img/capas/biblia-classica-comentada.svg',
                idCategoria: idCat1
            },
            {
                titulo: 'Bíblia Devocional Iluminada',
                traducao: 'ARC (Almeida Revista e Corrigida)',
                preco: 89.90,
                imagemUrl: '../img/capas/biblia-devocional-iluminada.svg',
                idCategoria: idCat2
            },
            {
                titulo: 'Bíblia Devocional Leitura Diária',
                traducao: 'NTLH (Nova Tradução na Linguagem de Hoje)',
                preco: 79.50,
                imagemUrl: '../img/capas/biblia-leitura-diaria.svg',
                idCategoria: idCat2
            },
            {
                titulo: 'Bíblia Ilustrada — Edição Clássica',
                traducao: 'NTLH (Linguagem Simplificada)',
                preco: 64.90,
                imagemUrl: '../img/capas/biblia-ilustrada-infantil.svg',
                idCategoria: idCat3
            },
            {
                titulo: 'Bíblia Sagrada — Fac-símile de Gutenberg',
                traducao: 'ARC (Almeida Revista e Corrigida)',
                preco: 149.90,
                imagemUrl: '../img/capas/biblia-gutenberg.svg',
                idCategoria: idCat4
            },
            {
                titulo: 'Bíblia Sagrada — Edição Histórica Ilustrada',
                traducao: 'NAA (Nova Almeida Atualizada)',
                preco: 129.00,
                imagemUrl: '../img/capas/biblia-historica.svg',
                idCategoria: idCat4
            }
        ]

        const produtosCriados = await Produto.bulkCreate(listaProdutos)
        console.log(`${produtosCriados.length} produtos cadastrados em lote (bulkCreate)!`)

        const listaEstoques = produtosCriados.map((prod, index) => ({
            idProduto: prod.codProduto,
            quantidadeDisponivel: 15 + (index * 5)
        }))

        await Estoque.bulkCreate(listaEstoques)
        console.log(`${listaEstoques.length} registros de estoque criados com sucesso!`)
    } catch (err) {
        console.error('Erro ao executar bulk de produtos:', err)
    } finally {
        await conn.close()
        console.log('Conexão encerrada.')
    }
}

popularProdutos()
