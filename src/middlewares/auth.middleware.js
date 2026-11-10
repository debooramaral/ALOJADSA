import dotenv from "dotenv";
import userService from "../services/user.service.js";
import jwt, { decode } from "jsonwebtoken";

dotenv.config();

export const authMiddleware = (req, res, next) => {
  try {
    const { authorization } = req.headers;

    //verificando se tem alguma coisa, se NÃO é não autorizado
    if (!authorization) {
      return res.send(401);
    }

    //pega a string que possui 2 itens e soma em um array, que verifica se tem 2 posições
    const parts = authorization.split(" ");

    if (parts.length !== 2) {
      return res.send(401);
    }

    //desestrutura o array, verifica o schema - bearer e o token
    const [schema, token] = parts;

    //verifica se schema é diferente de bearer e envia 401 não autorizado
    if (schema !== "Bearer") {
      return res.send(401);
    }

    //valida o token pelo JWT
    jwt.verify(token, process.env.SECRET_JWT, async (error, decoded) => {
      if (error) {
        return res.status(401).send({ message: "Token Invalido" });
      }

      //Verificando se o usuário é valido e esta registrado no banco de dados
      const user = await userService.findByIdService(decoded.id);

      console.log(user);

      if (!user || !user.id) {
        return res.status(401).send({ message: "Token Invalido!" });
      }

      //identificação do usuário logado
      req.userId = user._id;
      
      return next();
    });
  } catch (err) {
    res.status(500).send(err.message);
  }
};
