import { neo4jHelper } from '../../helpers/neo4jHelper.js';

export async function getRecomendacoes(request, response) {
    const { id } = request.params;
    const limiteSolicitado = Number(request.query.limite || 5);
    const limite = Number.isInteger(limiteSolicitado)
        ? Math.min(Math.max(limiteSolicitado, 1), 20)
        : 5;

    const result = await neo4jHelper.read(`
        MATCH (usuario:Usuario { id: $id })
        MATCH (sugestao:Usuario)
        WHERE sugestao.id <> usuario.id
          AND NOT (usuario)-[:AMIGO]->(sugestao)

        OPTIONAL MATCH (usuario)-[:AMIGO]->(amigoEmComum:Usuario)-[:AMIGO]->(sugestao)
        WITH usuario, sugestao, collect(DISTINCT amigoEmComum) AS amigosEmComum

        OPTIONAL MATCH (usuario)-[:CURTIU]->(postEmComum:Post)<-[:CURTIU]-(sugestao)
        WITH usuario, sugestao, amigosEmComum, collect(DISTINCT postEmComum) AS postsEmComum

        OPTIONAL MATCH (usuario)-[:SEGUE_PAGINA]->(paginaEmComum:Pagina)<-[:SEGUE_PAGINA]-(sugestao)
        WITH sugestao,
             amigosEmComum,
             postsEmComum,
             collect(DISTINCT paginaEmComum) AS paginasEmComum

        WITH sugestao,
             amigosEmComum,
             postsEmComum,
             paginasEmComum,
             (size(amigosEmComum) * 3) +
             (size(postsEmComum) * 2) +
             size(paginasEmComum) AS pontuacao
        WHERE pontuacao > 0

        RETURN sugestao, amigosEmComum, postsEmComum, paginasEmComum, pontuacao
        ORDER BY pontuacao DESC, sugestao.nome ASC
        LIMIT $limite
    `, { id, limite: neo4jHelper.int(limite) });

    return response.status(200).send({
        recomendacoes: result.records.map((record) => ({
            usuario: neo4jHelper.nodeToJson(record.get('sugestao')),
            pontuacao: record.get('pontuacao').toNumber(),
            motivo: 'Amigos em comum, posts curtidos em comum e paginas seguidas em comum',
            amigosEmComum: record.get('amigosEmComum').map(neo4jHelper.nodeToJson),
            postsEmComum: record.get('postsEmComum').map(neo4jHelper.nodeToJson),
            paginasEmComum: record.get('paginasEmComum').map(neo4jHelper.nodeToJson),
            pesos: {
                amigoEmComum: 3,
                postEmComum: 2,
                paginaEmComum: 1,
            },
        })),
        cypher: 'MATCH (usuario) MATCH (sugestao) OPTIONAL MATCH amigos/posts/paginas em comum RETURN sugestao, pontuacao',
    });
}
