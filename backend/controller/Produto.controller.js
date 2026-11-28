const Produto = require('../models/Produto')
const Categoria = require('../models/Categoria')

const cadastrar = async (req, res) => {
    const valores = req.body

    if (!valores.titulo || !valores.traducao || !valores.preco || !valores.idCategoria) {
        return res.status(400).json({ message: 'Campos Obrigatórios' })
    }

    try {
        const categoria = await Categoria.findByPk(valores.idCategoria)
        if (!categoria) {
            return res.status(404).json({ message: 'Categoria não encontrada' })
        }

        let dados = await Produto.create(valores)
        res.status(201).json({ message: 'Produto cadastrado com sucesso!', dados })
    } catch (err) {
        console.log('Erro ao cadastrar produto!', err)
        res.status(500).json({ message: 'Erro ao cadastrar produto!' })
    }
}

const listar = async (req, res) => {
    try {
        let dados = await Produto.findAll()
        res.status(200).json(dados)
    } catch (err) {
        console.log('Erro ao listar produtos!', err)
        res.status(500).json({ message: 'Erro ao listar produtos!' })
    }
}

const consultar = async (req, res) => {
    const id = req.params.id

    try {
        let dados = await Produto.findByPk(id)
        if (!dados) {
            return res.status(404).json({ message: 'Produto não encontrado!' })
        } else {
            res.status(200).json(dados)
        }
    } catch (err) {
        console.log('Erro ao consultar produto!', err)
        res.status(500).json({ message: 'Erro ao consultar produto!' })
    }
}

const atualizar = async (req, res) => {
    const id = req.params.id
    const valores = req.body

    if (!valores.titulo || !valores.traducao || !valores.preco || !valores.idCategoria) {
        return res.status(400).json({ message: 'Campos Obrigatórios' })
    }

    try {
        let dados = await Produto.findByPk(id)
        if (!dados) {
            return res.status(404).json({ message: 'Produto não encontrado' })
        }

        const categoria = await Categoria.findByPk(valores.idCategoria)
        if (!categoria) {
            return res.status(404).json({ message: 'Categoria não encontrada' })
        }

        await Produto.update(valores, { where: { codProduto: id } })
        dados = await Produto.findByPk(id)
        res.status(200).json({ message: 'Produto atualizado com sucesso!', dados })
    } catch (err) {
        console.log('Erro ao atualizar produto!', err)
        res.status(500).json({ message: 'Erro ao atualizar produto!' })
    }
}

const apagar = async (req, res) => {
    const id = req.params.id

    try {
        const dados = await Produto.findByPk(id)

        if (!dados) {
            return res.status(404).json({ message: 'Produto não encontrado' })
        } else {
            await Produto.destroy({ where: { codProduto: id } })
            res.status(200).json({ message: 'Produto excluído com sucesso!' })
        }
    } catch (err) {
        console.log('Erro ao excluir produto!', err)
        res.status(500).json({ message: 'Erro ao excluir produto!' })
    }
}

module.exports = { cadastrar, listar, consultar, atualizar, apagar }
