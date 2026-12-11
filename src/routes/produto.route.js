import express from "express";
import produtoController from '../controllers/produto.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import {pagination} from '../middlewares/pagination.middleware.js';

const route = express.Router()

route.post("/", authMiddleware, produtoController.createProduto);
route.get("/", pagination, produtoController.findAllProdutos);
route.get("/search", pagination, produtoController.searchByNome);
//Rotas com parametros, deixar separado, pois dá confusão na hora de saber qual 'get' usar
route.patch("/:identificador", produtoController.update);
route.get("/nomes", produtoController.findNomeProdutos); //Vem antes para evitar que o Express interprete /nomes como se fosse um ID
route.get("/:id", produtoController.findById); //manter . . 
route.delete("/nome/:nome", authMiddleware, produtoController.deleteProdutoByNome);
route.delete("/:id", authMiddleware, produtoController.deleteProdutoById);

export default route;
