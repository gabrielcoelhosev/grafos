import fastify from "fastify";
import { logger } from "./middlewares/logger.js";
import { routes } from "./routes/index.js";

export const app = fastify();
logger(app);
app.register(routes);

app.listen({port: 3333}, () => {
    console.log('Servidor rodando na porta 3333');
});
