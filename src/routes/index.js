import { usuariosRoutes } from './usuarios/index.js';

export async function routes(fastify){
    fastify.get('/check', async (request, response) => {
        response.status(200).send({
            data: 'Api de grafos online!'
        });
    });

    fastify.register(usuariosRoutes, { prefix: '/usuarios' });
}
