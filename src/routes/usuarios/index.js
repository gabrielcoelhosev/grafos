import { getUsuarios } from './getUsuarios.js';
import { criarUsuario } from './criarUsuario.js';
import { seguirUsuario } from './seguirUsuario.js';
import { getRedeUsuario } from './getRedeUsuario.js';
import { criarAmizade } from './criarAmizade.js';
import { getRecomendacoes } from './getRecomendacoes.js';
import { getRecomendacoesPaginas } from './getRecomendacoesPaginas.js';
import { getRecomendacoesPosts } from './getRecomendacoesPosts.js';
import { seedUsuarios } from './seedUsuarios.js';

async function routes(fastify){
    fastify.get('/', getUsuarios);
    fastify.post('/', criarUsuario);
    fastify.post('/seed', seedUsuarios);
    fastify.post('/:id/segue/:alvoId', seguirUsuario);
    fastify.post('/:id/amigos/:amigoId', criarAmizade);
    fastify.get('/:id/rede', getRedeUsuario);
    fastify.get('/:id/recomendacoes', getRecomendacoes);
    fastify.get('/:id/recomendacoes/posts', getRecomendacoesPosts);
    fastify.get('/:id/recomendacoes/paginas', getRecomendacoesPaginas);
}

export { routes as usuariosRoutes };
