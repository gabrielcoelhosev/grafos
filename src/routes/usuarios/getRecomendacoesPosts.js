import { neo4jHelper } from '../../helpers/neo4jHelper.js';

export async function getRecomendacoesPosts(request, response) {
    const { id } = request.params;
    const limiteSolicitado = Number(request.query.limite || 5);
    const limite = Number.isInteger(limiteSolicitado)
        ? Math.min(Math.max(limiteSolicitado, 1), 20)
        : 5;

    const result = await neo4jHelper.read(`
        MATCH (usuario:Usuario { id: $id })
        MATCH (usuario)-[:AMIGO]->(amigo:Usuario)-[:CURTIU]->(post:Post)
        WHERE NOT (usuario)-[:CURTIU]->(post)
        WITH post, collect(DISTINCT amigo) AS amigosQueCurtiram
        RETURN post, amigosQueCurtiram, size(amigosQueCurtiram) AS pontuacao
        ORDER BY pontuacao DESC, post.titulo ASC
        LIMIT $limite
    `, { id, limite: neo4jHelper.int(limite) });

    return response.status(200).send({
        recomendacoes: result.records.map((record) => ({
            post: neo4jHelper.nodeToJson(record.get('post')),
            pontuacao: record.get('pontuacao').toNumber(),
            motivo: 'Posts curtidos por amigos',
            amigosQueCurtiram: record.get('amigosQueCurtiram').map(neo4jHelper.nodeToJson),
        })),
        cypher: 'MATCH (usuario)-[:AMIGO]->(amigo)-[:CURTIU]->(post) WHERE NOT (usuario)-[:CURTIU]->(post) RETURN post',
    });
}
