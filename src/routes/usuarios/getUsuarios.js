import { neo4jHelper } from '../../helpers/neo4jHelper.js';

export async function getUsuarios(request, response) {
    const result = await neo4jHelper.read(`
        MATCH (usuario:Usuario)
        OPTIONAL MATCH (usuario)-[relacao:AMIGO]->(amigo:Usuario)
        RETURN usuario, collect({ relacao: relacao, amigo: amigo }) AS conexoes
        ORDER BY usuario.nome
    `);

    return response.status(200).send({
        usuarios: result.records.map((record) => ({
            ...neo4jHelper.nodeToJson(record.get('usuario')),
            amigos: record.get('conexoes')
                .filter((conexao) => conexao.relacao && conexao.amigo)
                .map((conexao) => ({
                    relacao: neo4jHelper.relationshipToJson(conexao.relacao),
                    usuario: neo4jHelper.nodeToJson(conexao.amigo),
                })),
        })),
        cypher: 'MATCH (usuario:Usuario) OPTIONAL MATCH (usuario)-[:AMIGO]->(amigo:Usuario) RETURN usuario, amigo',
    });
}
