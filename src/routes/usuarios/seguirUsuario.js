import { neo4jHelper } from '../../helpers/neo4jHelper.js';

export async function seguirUsuario(request, response) {
    const { id, alvoId } = request.params;

    if (id === alvoId) {
        return response.status(400).send({
            erro: 'Um usuario nao pode seguir ele mesmo.',
        });
    }

    const result = await neo4jHelper.write(`
        MATCH (origem:Usuario { id: $id })
        MATCH (destino:Usuario { id: $alvoId })
        MERGE (origem)-[relacao:SEGUE]->(destino)
        ON CREATE SET relacao.criadoEm = datetime()
        RETURN origem, relacao, destino
    `, { id, alvoId });

    if (result.records.length === 0) {
        return response.status(404).send({
            erro: 'Usuario de origem ou destino nao encontrado.',
        });
    }

    const record = result.records[0];

    return response.status(201).send({
        origem: neo4jHelper.nodeToJson(record.get('origem')),
        relacao: neo4jHelper.relationshipToJson(record.get('relacao')),
        destino: neo4jHelper.nodeToJson(record.get('destino')),
        cypher: 'MATCH (origem:Usuario { id }) MATCH (destino:Usuario { id: alvoId }) MERGE (origem)-[:SEGUE]->(destino)',
    });
}
