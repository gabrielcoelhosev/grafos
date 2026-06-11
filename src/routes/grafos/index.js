import { neo4jHelper } from '../../helpers/neo4jHelper.js';

const conceitos = [
    { nome: 'Grafo', descricao: 'Estrutura formada por nos e relacoes.' },
    { nome: 'No', descricao: 'Entidade principal do grafo, como Usuario ou Conceito.' },
    { nome: 'Relacao', descricao: 'Ligacao direcionada entre dois nos.' },
    { nome: 'Propriedade', descricao: 'Dado salvo em um no ou relacao.' },
    { nome: 'Label', descricao: 'Categoria de um no, como Usuario ou Conceito.' },
    { nome: 'Cypher', descricao: 'Linguagem de consulta usada pelo Neo4j.' },
    { nome: 'Neo4j', descricao: 'Banco de dados orientado a grafos.' },
];

async function seedConceitos(request, response) {
    const conceitosResult = await neo4jHelper.write(`
        UNWIND $conceitos AS conceito
        MERGE (c:Conceito { nome: conceito.nome })
        SET c.descricao = conceito.descricao
        RETURN count(c) AS total
    `, { conceitos });

    const relacoesResult = await neo4jHelper.write(`
        MATCH (grafo:Conceito { nome: 'Grafo' })
        MATCH (no:Conceito { nome: 'No' })
        MATCH (relacao:Conceito { nome: 'Relacao' })
        MATCH (propriedade:Conceito { nome: 'Propriedade' })
        MATCH (label:Conceito { nome: 'Label' })
        MATCH (cypher:Conceito { nome: 'Cypher' })
        MATCH (neo4j:Conceito { nome: 'Neo4j' })

        MERGE (grafo)-[r1:TEM_PARTE]->(no)
        MERGE (grafo)-[r2:TEM_PARTE]->(relacao)
        MERGE (no)-[r3:PODE_TER]->(propriedade)
        MERGE (no)-[r4:PODE_TER]->(label)
        MERGE (relacao)-[r5:PODE_TER]->(propriedade)
        MERGE (neo4j)-[r6:CONSULTADO_COM]->(cypher)
        MERGE (neo4j)-[r7:ARMAZENA]->(grafo)

        RETURN 7 AS relacoesCriadas
    `);

    return response.status(201).send({
        mensagem: 'Grafo de conceitos criado/atualizado.',
        totalConceitos: conceitosResult.records[0].get('total').toNumber(),
        totalRelacoes: relacoesResult.records[0].get('relacoesCriadas').toNumber(),
    });
}

async function getConceitos(request, response) {
    const result = await neo4jHelper.read(`
        MATCH (origem:Conceito)-[relacao]->(destino:Conceito)
        RETURN origem, relacao, destino
        ORDER BY origem.nome, type(relacao), destino.nome
    `);

    return response.status(200).send({
        nos: result.records.flatMap((record) => [
            neo4jHelper.nodeToJson(record.get('origem')),
            neo4jHelper.nodeToJson(record.get('destino')),
        ]).filter((node, index, nodes) => (
            nodes.findIndex((item) => item.id === node.id) === index
        )),
        relacoes: result.records.map((record) => neo4jHelper.relationshipToJson(record.get('relacao'))),
        cypher: 'MATCH (origem:Conceito)-[relacao]->(destino:Conceito) RETURN origem, relacao, destino',
    });
}

export async function grafosRoutes(fastify) {
    fastify.post('/conceitos/seed', seedConceitos);
    fastify.get('/conceitos', getConceitos);
}
