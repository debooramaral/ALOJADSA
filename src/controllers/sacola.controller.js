import * as sacolaService from "../services/sacola.service.js";

//Adicionar Produto a sacola - CPF
const addToSacola = async (req, res) => {
    const { cpf } = req.params; //CPF do usuário
    const { produtoId, produtoNome } = req.body; //Produto a ser adicionada
    const quantidade = Number(req.body.quantidade); //Quantidade forçando numero

    try {
        //Pega do service
        const user = await sacolaService.addToSacola({cpf, produtoId, produtoNome, quantidade});
        //Detalhes do usuário e do produto
        res.status(200).send({
            message: "Produto adicionado à sacola",
            usuario: {
                nome: user.nome,
                cpf: user.cpf,
                telefone: user.telefone,
                email: user.email
            },
            sacola: user.sacola
        });
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

const removeFromSacola = async (req, res) => {
    const { cpf } = req.params; //CPF do usuário
    const { produtoId } = req.body; //Produto e quantidade a ser adicionada

    try {
        //Pega do service
        const { user } = await sacolaService.removeFromSacola(cpf, produtoId);

        //Detalhes do usuário e do produto
        res.status(200).send({
            message: "Sacola atualizada com sucesso",
            sacola: user.sacola
        });
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

const viewSacola = async (req, res) => {
    const { cpf } = req.params; //CPF do usuário
    
    try {
        //Recebe os paramentros de paginação definidos pelo middleware
        const {limit, offset} = req.pagination;
        
        //Pega do service
        const {user, sacola, totalItens, totalSacola, totalProdutos} = await sacolaService.viewSacola(cpf, offset, limit);
        
        const currentUrl = req.baseUrl;

        //Criando a proxima pagina
        const next = offset + limit;
        const nextUrl = next < totalProdutos ? `${currentUrl}?limit=${limit}&offset=${next}` : null;
        //Criando a pagina anterior
        const previous = offset - limit < 0 ? null : offset - limit;
        const previousUrl = previous != null ? `${currentUrl}?limit=${limit}&offset=${previous}` : null;

        //Detalhes do usuário e do produto
        res.status(200).send({
            usuario: {
                nome: user.nome,
                cpf: user.cpf,
                telefone: user.telefone,
                email: user.email
            },

            nextUrl,
            previousUrl,
            limit,
            offset,
            totalProdutos,
            sacola, 
            totalItens, 
            totalSacola
        });
        
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

export { addToSacola, removeFromSacola, viewSacola };
