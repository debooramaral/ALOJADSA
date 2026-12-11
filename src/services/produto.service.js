import Produto from "../models/Produto.js";

const createProdutoService = (body) => Produto.create(body);

const findAllProdutosService = (offset, limit) => Produto.find().sort({_id: -1}).skip(offset).limit(limit);

//conta-se quantos documentos temos nessa collection
const countProdutos = () => Produto.countDocuments();

const findByIdService = (id) => Produto.findById(id);

//Tras array, uma lista de nomes e define a paginação 
const searchByNomeService = (nome, offset, limit) => Produto.find({
    nome: { $regex: `${nome || ""}`, $options: "i" }
}).skip(offset).limit(limit);

//Contagem de produtos a partir da pesquisa, sem paginação
const countProdutosPorNome = (nome) => Produto.countDocuments({nome: {$regex: nome, $options: "i"}});

// Busca todos os produtos que contenham a palavra informada
const findProdutosByNome = (nome) => Produto.find({ nome: { $regex: nome, $options: "i"}}, {nome: 1});

//Atualiza produto pelo id
const updateByIdService = (id, camposParaAtualizar) => {
    return Produto.findByIdAndUpdate(
        id,
        {$set: camposParaAtualizar},
        {new: true, runValidators: true}
    );
};

const updateService = async (nome, camposParaAtualizar) => {
    return await Produto.findOneAndUpdate(
        { nome: { $regex: nome, $options: "i"} },
        { $set: camposParaAtualizar },
        { new: true, runValidators: true }
    );
};

//Lista de NOME e ID dos produtos
const findNomeProdutosService = () => Produto.find({}, {nome: 1});

//Excluir produto por ID
const deleteProdutoByIdService = (id) => Produto.findByIdAndDelete(id);

//Excluir produto pelo nome
const deleteProdutoByNomeService = (nome) => Produto.findOneAndDelete({
    nome: {$regex: `^${nome}$`, $options: "i"}
});

export default { createProdutoService, findAllProdutosService, findByIdService, searchByNomeService, updateService, findProdutosByNome, deleteProdutoByIdService, deleteProdutoByNomeService, findNomeProdutosService, countProdutos, countProdutosPorNome,updateByIdService };