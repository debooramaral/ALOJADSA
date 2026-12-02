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

//Traz apenas um item ou nulo, para lidar apenas com um documento
const findProdutoByNome = (nome) => Produto.findOne({ nome });

const updateService = async (nome, camposParaAtualizar) => {
    await Produto.findOneAndUpdate(
        { nome },
        { $set: camposParaAtualizar },
        { new: true }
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

export default { createProdutoService, findAllProdutosService, findByIdService, searchByNomeService, updateService, findProdutoByNome, deleteProdutoByIdService, deleteProdutoByNomeService, findNomeProdutosService, countProdutos, countProdutosPorNome };