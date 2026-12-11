import mongoose from "mongoose";
import produtoService from '../services/produto.service.js';

const createProduto = async (req, res) => {
    try {
        const camposObrigatoriosP = ['nome', 'preço', 'imagem', 'tipo', 'descriçao'];

        //verifica se todos os campos obrigatorios estão presentes

        const camposFaltandoP = camposObrigatoriosP.filter(campo => !req.body[campo]);

        if (camposFaltandoP.length > 0) {
            return res.status(400).send({
                message: `Preencha todos os campos para cadastrar produtos. Falta: ${camposFaltandoP.join(', ')}`
            });
        }

        const produto = await produtoService.createProdutoService(req.body);

        if (!produto) {
            return res.status(400).send({ message: "Erro na criação do produto" })
        }

        res.status(201).send({
            message: "Produto criado com sucesso ",
            produto: {
                id: produto._id,
                nome: req.body.nome,
                preço: req.body.preço,
                imagem: req.body.imagem,
                tipo: req.body.tipo,
                descriçao: req.body.descriçao,
            },
        });
    } catch (err) {
        res.status(500).send({ message: err.message })
    }
}

const findAllProdutos = async (req, res) => {
    try {
        const {limit, offset} = req.pagination; //middleware 

        const produtos = await produtoService.findAllProdutosService(offset, limit);
        const total = await produtoService.countProdutos()
        const currentUrl = req.baseUrl;

        //Criando a proxima pagina
        const next = offset + limit;
        //Operador Ternário, tipo pergunta
        const nextUrl = next < total ? `${currentUrl}?limit=${limit}&offset=${next}` : null;
        //Criando a pagina anterior
        const previous = offset - limit < 0 ? null : offset - limit;
        const previousUrl = previous != null ? `${currentUrl}?limit=${limit}&offset=${previous}` : null;


        if (produtos.length === 0) {
            return res.status(400).send({ message: "Não há produtos cadastrados" })
        }

        res.send({
            nextUrl,
            previousUrl,
            limit,
            offset,
            total,

            results: produtos
        });
    } catch (err) {
        res.status(500).send({ message: err.message })
    }
};

//Lista de Nome e ID dos Produtos
const findNomeProdutos = async (req, res) => {
    try{
        const produtos = await produtoService.findNomeProdutosService();

        if(produtos.length === 0){
            return res.status(404).send({message: "Não há produtos cadastrados"});
        }

        res.send({
            results: produtos.map((item)=> ({
                id: item._id,
                nome: item.nome
            }))
        });
    } catch(err){
        res.status(500).send({message: err.message});
    }
};

//DELETE por ID
const deleteProdutoById = async (req,res) => {
    try{
        const {id} = req.params;

        if(!mongoose.Types.ObjectId.isValid(id)){
            return res.status(400).send({
                message: "ID invalido"
            });
        }
        
        const produto = await produtoService.deleteProdutoByIdService(id);

        if (!produto){
            return res.status(404).send({
                message: "Produto não encontrado"
            });
        }

        return res.status(200).send({
            message: "Produto excluido com sucesso",
            produto: {
                id: produto._id,
                nome: produto.nome
            }
        });
    } catch (err) {
        res.status(500).send({message: err.message});
    }
};

//DELETE por Nome
const deleteProdutoByNome = async (req, res) => {
    try{
        const {nome} = req.params;

        const produto = await produtoService.deleteProdutoByNomeService(nome);

        if(!produto){
            return res.status(404).send({
                message: "Produto não encontrado"
            });
        }

        return res.status(200).send({
            message: "Produto excluido com sucesso",
            produto: {
                id: produto._id,
                nome: produto.nome
            }
        });
    } catch (err) {
        res.status(500).send({message: err.message})
    }
};

//Manter..
const findById = async (req, res) => {
    try {
        const id = req.params.id;

        // if (!mongoose.Types.ObjectId.isValid(id)) {
        //     return res.status(400).send({ message: "ID Inválido" })
        // }

        const produto = await produtoService.findByIdService(id)

        if (!produto) {
            return res.status(400).send({ message: "Produto não encontrado :#" })
        }

        res.send(produto)
    } catch (err) {
        res.status(500).send({ message: err.message })
    }
};

//Aula 24
const searchByNome = async (req, res) => {
    try {
        const { nome } = req.query;

        const {limit, offset} = req.pagination; //middleware 

        const produto = await produtoService.searchByNomeService(nome, offset, limit);

        const total = await produtoService.countProdutos()
        const currentUrl = req.baseUrl;

        //Criando a proxima pagina
        const next = offset + limit;
        //Operador Ternário, tipo pergunta
        const nextUrl = next < total ? `${currentUrl}?limit=${limit}&offset=${next}` : null;
        //Criando a pagina anterior
        const previous = offset - limit < 0 ? null : offset - limit;
        const previousUrl = previous != null ? `${currentUrl}?limit=${limit}&offset=${previous}` : null;

        if (produto.length === 0) {
            return res.status(400).send({ message: "Não existe produto com este nome" });
        }

        res.send({
            nextUrl,
            previousUrl,
            limit,
            offset,
            total,

            results: produto
        });
    } catch (err) {
        res.status(500).send({ message: err.message })
    }

};

const update = async (req, res) => {
    try {
        const { nome, preço, imagem, tipo, descriçao } = req.body;

        //recebe o nome ou ID informado na URL
        const identificadorNomeouId = req.params.identificador; 

        //Identifica se o parâmetro recebido é um ID válido
        const ehId = mongoose.Types.ObjectId.isValid(identificadorNomeouId);

        let produto;

        if (ehId){
            //Busca o produto pelo ID
            produto = await produtoService.findByIdService(identificadorNomeouId);

            if(!produto){
                return res.status(404).send({message: "Produto não encontrado"});
            }
        } else {
            //Busca produtos que contenham o nome informado
            const produtos = await produtoService.findProdutosByNome(identificadorNomeouId);

            //Verifica se a busca encontrou mais de um produto
            if(produtos.length > 1){
                return res.status(409).send({
                    message: "mais de um produto encontrado, escolha pelo ID",
                    produtos: produtos.map(produto => ({
                        _id: produto._id,
                        nome: produto.nome
                    }))
                });
            }

            //Verifica se a busca encontrou algum produto
            if(produtos.length === 0){
                return res.status(404).send({message: "Produto não encontrado"});
            }

            //Selecione o único produto encontrado
            produto = produtos[0];
        }

        //Verificar se algum campo foi enviado e possui valor diferente
        const NaoAlterado =
            (nome === undefined || nome === produto.nome) &&
            (preço === undefined || preço === produto.preço) &&
            (imagem === undefined || imagem === produto.imagem) &&
            (tipo === undefined || tipo === produto.tipo) &&
            (descriçao === undefined || descriçao === produto.descriçao);
        if (NaoAlterado) {
            return res.status(400).send({ message: "Nenhuma alteração feita. Atualize pelo menos um campo" });
        }

        //Filtrar apenas os enviados que possuem valores diferentes dos atuais
        const camposParaAtualizar = {};
        if (nome !== undefined && nome !== produto.nome) camposParaAtualizar.nome = nome;
        if (preço !== undefined && preço !== produto.preço) camposParaAtualizar.preço = preço;
        if (imagem !== undefined && imagem !== produto.imagem) camposParaAtualizar.imagem = imagem;
        if (tipo !== undefined && tipo !== produto.tipo) camposParaAtualizar.tipo = tipo;
        if (descriçao !== undefined && descriçao !== produto.descriçao) camposParaAtualizar.descriçao = descriçao;

        //Atualiza o produto pelo ID ou pelo nome
        if(ehId){
            await produtoService.updateByIdService(identificadorNomeouId, camposParaAtualizar);
        } else {
            await produtoService.updateService(identificadorNomeouId, camposParaAtualizar);
        }

        res.send({ message: "Produto Atualizado" });

    } catch (error) {
        console.error("Erro ao atualizar usuário:", error);
        res.status(500).send({ message: "Erro interno no servidor" })
    }
};

export default { createProduto, findAllProdutos, findById, searchByNome, update, findNomeProdutos, deleteProdutoByNome, deleteProdutoById }
