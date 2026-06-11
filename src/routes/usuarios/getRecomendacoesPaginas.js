import { neo4jHelper } from '../../helpers/neo4jHelper.js';

export async function getRecomendacoesPaginas(request, response) {
    const { id } = request.params;
    const limiteSolicitado = Number(request.query.limite || 5);
    const limite = Number.isInteger(limiteSolicitado)
        ? Math.min(Math.max(limiteSolicitado, 1), 20)
        : 5;

    const result = await neo4jHelper.read(`
        MATCH (usuario:Usuario { id: $id })
        MATCH (usuario)-[:AMIGO]->(amigo:Usuario)-[:SEGUE_PAGINA]->(pagina:Pagina)
        WHERE NOT (usuario)-[:SEGUE_PAGINA]->(pagina)
        WITH pagina, collect(DISTINCT amigo) AS amigosQueSeguem
        RETURN pagina, amigosQueSeguem, size(amigosQueSeguem) AS pontuacao
        ORDER BY pontuacao DESC, pagina.nome ASC
        LIMIT $limite
    `, { id, limite: neo4jHelper.int(limite) });

    return response.status(200).send({
        recomendacoes: result.records.map((record) => ({
            pagina: neo4jHelper.nodeToJson(record.get('pagina')),
            pontuacao: record.get('pontuacao').toNumber(),
            motivo: 'Paginas seguidas por amigos',
            amigosQueSeguem: record.get('amigosQueSeguem').map(neo4jHelper.nodeToJson),
        })),
        cypher: 'MATCH (usuario)-[:AMIGO]->(amigo)-[:SEGUE_PAGINA]->(pagina) WHERE NOT (usuario)-[:SEGUE_PAGINA]->(pagina) RETURN pagina',
    });
}
