export const pagination = (req, res, next) => {
    let {limit, offset} = req.query; //recebe os parametros enviados pela URL

    limit = Number(limit);
    offset = Number(offset);
    
    if (!limit || limit <= 0 || !Number.isInteger(limit)){
        limit = 3;
    }
    if (!Number.isInteger(offset) || offset < 0 ){
        offset = 0;
    }
    //Cria-se uma propriedade dentro do objeto req para transportar os valores tratados
    req.pagination = { 
        limit,
        offset
    };
    next(); //continue para o proximo middleware ou controller
};