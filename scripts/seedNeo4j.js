import neo4j from 'neo4j-driver';

const usuarios = [
    { id: 'ana', nome: 'Ana', email: 'ana@email.com' },
    { id: 'bruno', nome: 'Bruno', email: 'bruno@email.com' },
    { id: 'carla', nome: 'Carla', email: 'carla@email.com' },
    { id: 'diego', nome: 'Diego', email: 'diego@email.com' },
    { id: 'elisa', nome: 'Elisa', email: 'elisa@email.com' },
    { id: 'felipe', nome: 'Felipe', email: 'felipe@email.com' },
    { id: 'gabriela', nome: 'Gabriela', email: 'gabriela@email.com' },
    { id: 'heitor', nome: 'Heitor', email: 'heitor@email.com' },
];

const amizades = [
    ['ana', 'bruno'],
    ['ana', 'carla'],
    ['bruno', 'diego'],
    ['bruno', 'elisa'],
    ['carla', 'elisa'],
    ['carla', 'felipe'],
    ['diego', 'gabriela'],
    ['elisa', 'gabriela'],
    ['felipe', 'heitor'],
    ['gabriela', 'heitor'],
];

const posts = [
    { id: 'post-grafos', titulo: 'Introducao a grafos', tema: 'tecnologia' },
    { id: 'post-neo4j', titulo: 'Consultas com Cypher', tema: 'tecnologia' },
    { id: 'post-logistica', titulo: 'Rotas e logistica', tema: 'pesquisa operacional' },
    { id: 'post-musica', titulo: 'Playlist para estudar', tema: 'musica' },
    { id: 'post-filmes', titulo: 'Filmes sobre tecnologia', tema: 'entretenimento' },
];

const paginas = [
    { id: 'pagina-neo4j', nome: 'Neo4j Brasil', categoria: 'tecnologia' },
    { id: 'pagina-po', nome: 'Pesquisa Operacional na Pratica', categoria: 'educacao' },
    { id: 'pagina-dev', nome: 'Dev Backend', categoria: 'tecnologia' },
    { id: 'pagina-musica', nome: 'Musica para Foco', categoria: 'musica' },
];

const curtidas = [
    ['ana', 'post-grafos'],
    ['bruno', 'post-grafos'],
    ['bruno', 'post-neo4j'],
    ['carla', 'post-grafos'],
    ['carla', 'post-logistica'],
    ['diego', 'post-neo4j'],
    ['diego', 'post-grafos'],
    ['diego', 'post-filmes'],
    ['elisa', 'post-grafos'],
    ['elisa', 'post-neo4j'],
    ['elisa', 'post-logistica'],
    ['felipe', 'post-logistica'],
    ['felipe', 'post-musica'],
    ['gabriela', 'post-filmes'],
    ['heitor', 'post-musica'],
];

const paginasSeguidas = [
    ['ana', 'pagina-neo4j'],
    ['bruno', 'pagina-neo4j'],
    ['bruno', 'pagina-dev'],
    ['carla', 'pagina-po'],
    ['carla', 'pagina-neo4j'],
    ['diego', 'pagina-neo4j'],
    ['diego', 'pagina-dev'],
    ['elisa', 'pagina-neo4j'],
    ['elisa', 'pagina-po'],
    ['elisa', 'pagina-dev'],
    ['felipe', 'pagina-po'],
    ['gabriela', 'pagina-musica'],
    ['heitor', 'pagina-musica'],
];

const cypher = `
    UNWIND $usuarios AS item
    MERGE (usuario:Usuario { id: item.id })
    SET usuario.nome = item.nome,
        usuario.email = item.email,
        usuario.criadoEm = coalesce(usuario.criadoEm, datetime())

    WITH count(usuario) AS totalUsuarios
    UNWIND $amizades AS amizade
    MATCH (origem:Usuario { id: amizade[0] })
    MATCH (destino:Usuario { id: amizade[1] })
    MERGE (origem)-[ida:AMIGO]->(destino)
    ON CREATE SET ida.criadoEm = datetime()
    MERGE (destino)-[volta:AMIGO]->(origem)
    ON CREATE SET volta.criadoEm = datetime()

    WITH totalUsuarios, count(ida) AS totalAmizades
    UNWIND $posts AS item
    MERGE (post:Post { id: item.id })
    SET post.titulo = item.titulo,
        post.tema = item.tema,
        post.criadoEm = coalesce(post.criadoEm, datetime())

    WITH totalUsuarios, totalAmizades, count(post) AS totalPosts
    UNWIND $paginas AS item
    MERGE (pagina:Pagina { id: item.id })
    SET pagina.nome = item.nome,
        pagina.categoria = item.categoria,
        pagina.criadoEm = coalesce(pagina.criadoEm, datetime())

    WITH totalUsuarios, totalAmizades, totalPosts, count(pagina) AS totalPaginas
    UNWIND $curtidas AS curtida
    MATCH (usuario:Usuario { id: curtida[0] })
    MATCH (post:Post { id: curtida[1] })
    MERGE (usuario)-[relacaoCurtida:CURTIU]->(post)
    ON CREATE SET relacaoCurtida.criadoEm = datetime()

    WITH totalUsuarios, totalAmizades, totalPosts, totalPaginas, count(relacaoCurtida) AS totalCurtidas
    UNWIND $paginasSeguidas AS paginaSeguida
    MATCH (usuario:Usuario { id: paginaSeguida[0] })
    MATCH (pagina:Pagina { id: paginaSeguida[1] })
    MERGE (usuario)-[relacaoSegue:SEGUE_PAGINA]->(pagina)
    ON CREATE SET relacaoSegue.criadoEm = datetime()

    RETURN totalUsuarios,
           totalAmizades,
           totalPosts,
           totalPaginas,
           totalCurtidas,
           count(relacaoSegue) AS totalPaginasSeguidas
`;

const driver = neo4j.driver(
    process.env.NEO4J_URI || 'bolt://localhost:7687',
    neo4j.auth.basic(
        process.env.NEO4J_USER || 'neo4j',
        process.env.NEO4J_PASSWORD || 'password',
    ),
);

const session = driver.session({
    database: process.env.NEO4J_DATABASE || 'neo4j',
});

try {
    const result = await session.executeWrite((transaction) => transaction.run(cypher, {
        usuarios,
        amizades,
        posts,
        paginas,
        curtidas,
        paginasSeguidas,
    }));

    const record = result.records[0];

    console.log('Grafo social criado/atualizado com sucesso.');
    console.log({
        usuarios: record.get('totalUsuarios').toNumber(),
        amizades: record.get('totalAmizades').toNumber(),
        posts: record.get('totalPosts').toNumber(),
        paginas: record.get('totalPaginas').toNumber(),
        curtidas: record.get('totalCurtidas').toNumber(),
        paginasSeguidas: record.get('totalPaginasSeguidas').toNumber(),
    });
} catch (error) {
    console.error('Erro ao popular o Neo4j.');
    console.error(error.message);
    process.exitCode = 1;
} finally {
    await session.close();
    await driver.close();
}
