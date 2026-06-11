import { neo4jHelper } from '../../helpers/neo4jHelper.js';

export async function criarAmizade(request, response) {
    const { id, amigoId } = request.params;

    if (id === amigoId) {
        return response.status(400).send({
            erro: 'Um usuario nao pode ser amigo dele mesmo.',
        });
    }

    const result = await neo4jHelper.write(`
        MATCH (usuario:Usuario { id: $id })
        MATCH (amigo:Usuario { id: $amigoId })
        MERGE (usuario)-[ida:AMIGO]->(amigo)
        ON CREATE SET ida.criadoEm = datetime()
        MERGE (amigo)-[volta:AMIGO]->(usuario)
        ON CREATE SET volta.criadoEm = datetime()
        RETURN usuario, ida, amigo, volta
    `, { id, amigoId });

    if (result.records.length === 0) {
        return response.status(404).send({
            erro: 'Usuario ou amigo nao encontrado.',
        });
    }

    const record = result.records[0];

    return response.status(201).send({
        usuario: neo4jHelper.nodeToJson(record.get('usuario')),
        amigo: neo4jHelper.nodeToJson(record.get('amigo')),
        relacoes: [
            neo4jHelper.relationshipToJson(record.get('ida')),
            neo4jHelper.relationshipToJson(record.get('volta')),
        ],
        cypher: 'MATCH (usuario:Usuario { id }) MATCH (amigo:Usuario { id: amigoId }) MERGE (usuario)-[:AMIGO]->(amigo) MERGE (amigo)-[:AMIGO]->(usuario)',
    });
}
