import { usuariosRoutes } from './usuarios/index.js';
import { grafosRoutes } from './grafos/index.js';

export async function routes(fastify){
    fastify.get('/check', async (request, response) => {
        response.status(200).send({
            data: 'Api de grafos online!'
        });
    });

    fastify.register(usuariosRoutes, { prefix: '/usuarios' });
    fastify.register(grafosRoutes, { prefix: '/grafos' });
}
