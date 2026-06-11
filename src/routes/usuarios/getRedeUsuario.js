import { neo4jHelper } from '../../helpers/neo4jHelper.js';

export async function getRedeUsuario(request, response) {
    const { id } = request.params;
    const profundidadeSolicitada = Number(request.query.profundidade || 2);
    const profundidade = Number.isInteger(profundidadeSolicitada)
        ? Math.min(Math.max(profundidadeSolicitada, 1), 4)
        : 2;

    const result = await neo4jHelper.read(`
        MATCH caminho = (origem:Usuario { id: $id })-[:AMIGO*1..${profundidade}]->(usuario:Usuario)
        RETURN caminho
        LIMIT 50
    `, { id });

    const nodesById = new Map();
    const relationshipsById = new Map();

    result.records.forEach((record) => {
        const caminho = record.get('caminho');

        caminho.segments.forEach((segment) => {
            [segment.start, segment.end].forEach((node) => {
                nodesById.set(node.identity.toString(), neo4jHelper.nodeToJson(node));
            });

            relationshipsById.set(
                segment.relationship.identity.toString(),
                neo4jHelper.relationshipToJson(segment.relationship),
            );
        });
    });

    return response.status(200).send({
        profundidade,
        nos: [...nodesById.values()],
        relacoes: [...relationshipsById.values()],
        cypher: `MATCH caminho = (origem:Usuario { id })-[:AMIGO*1..${profundidade}]->(usuario:Usuario) RETURN caminho`,
    });
}
