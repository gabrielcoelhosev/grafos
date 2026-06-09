import { getUsuarios } from './getUsuarios.js';

async function routes(fastify){
    fastify.get('/', getUsuarios);
}

export { routes as usuariosRoutes };
