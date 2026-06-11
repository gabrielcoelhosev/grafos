import { randomUUID } from 'node:crypto';
import { neo4jHelper } from '../../helpers/neo4jHelper.js';

export async function criarUsuario(request, response) {
    const { nome, email } = request.body || {};

    if (!nome) {
        return response.status(400).send({
            erro: 'Informe o campo nome.',
        });
    }

    const result = await neo4jHelper.write(`
        CREATE (usuario:Usuario {
            id: $id,
            nome: $nome,
            email: $email,
            criadoEm: datetime()
        })
        RETURN usuario
    `, {
        id: randomUUID(),
        nome,
        email: email || null,
    });

    return response.status(201).send({
        usuario: neo4jHelper.nodeToJson(result.records[0].get('usuario')),
        cypher: 'CREATE (usuario:Usuario { id, nome, email }) RETURN usuario',
    });
}
