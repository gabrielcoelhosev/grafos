# Sistema de Recomendacao com Neo4j

Projeto desenvolvido para estudar e demonstrar o uso de **bancos de dados em grafos** com **Neo4j**, aplicando o conceito em um sistema simples de recomendacao de amizades.

O foco principal nao e construir uma API complexa ou aplicar uma arquitetura sofisticada. A ideia central e entender e demonstrar como dados conectados podem ser modelados como grafo e usados para gerar recomendacoes.

## Objetivo

Este projeto tem como objetivo mostrar, na pratica, como um banco de dados orientado a grafos pode ser usado para:

- modelar usuarios, amizades, posts e paginas;
- representar conexoes como relacionamentos reais no banco;
- navegar por caminhos no grafo;
- gerar recomendacoes com base em conexoes em comum;
- relacionar teoria dos grafos com problemas de tomada de decisao.

O exemplo principal e uma recomendacao de amizade baseada em tres criterios:

- amigos em comum;
- posts curtidos em comum;
- paginas seguidas em comum.

## Relacao com Grafos

No Neo4j, os dados sao representados como:

- **Nos**: entidades do sistema, como usuarios, posts e paginas.
- **Relacionamentos/Arestas**: conexoes entre os nos.
- **Propriedades**: dados salvos nos nos ou nas relacoes.

Modelo principal:

```text
(:Usuario)-[:AMIGO]->(:Usuario)
(:Usuario)-[:CURTIU]->(:Post)
(:Usuario)-[:SEGUE_PAGINA]->(:Pagina)
```

Exemplo:

```text
Ana - AMIGO -> Bruno
Ana - CURTIU -> Introducao a grafos
Ana - SEGUE_PAGINA -> Neo4j Brasil
```

## Como a Recomendacao Funciona

A recomendacao principal sugere novos amigos para um usuario.

Para isso, o sistema analisa possiveis candidatos e calcula uma pontuacao com base em conexoes em comum:

```text
amigo em comum   = 3 pontos
post em comum    = 2 pontos
pagina em comum  = 1 ponto
```

Exemplo para a Ana:

```text
Elisa
- amigos em comum: Bruno e Carla
- post em comum: Introducao a grafos
- pagina em comum: Neo4j Brasil
```

Pontuacao:

```text
2 amigos em comum * 3 = 6
1 post em comum   * 2 = 2
1 pagina em comum * 1 = 1
Total = 9
```

Essa pontuacao nao e automatica do Neo4j. Ela e uma regra de negocio criada no projeto. O papel do Neo4j e facilitar a descoberta das conexoes no grafo.

## Relacao com Pesquisa Operacional

Bancos de dados em grafos sao uteis em Pesquisa Operacional porque muitos problemas podem ser representados como redes:

- rotas e logistica;
- redes de transporte;
- fluxo de informacoes;
- sistemas de recomendacao;
- planejamento de trajetos;
- otimizacao de redes;
- analise de conexoes.

Neste projeto, a recomendacao funciona como um problema de analise de rede e tomada de decisao: o sistema avalia conexoes em comum e ordena os candidatos mais relevantes.

## Tecnologias

- Node.js
- Fastify
- Neo4j
- Neo4j Driver
- Docker Compose
- Cypher

## Linguagem de Consulta

O Neo4j usa a linguagem **Cypher**.

Exemplo:

```cypher
MATCH (u:Usuario)-[r:AMIGO]->(a:Usuario)
RETURN u, r, a
```

Essa consulta procura o padrao:

```text
Usuario -> AMIGO -> Usuario
```

## Como Rodar o Projeto

### 1. Instalar dependencias

```bash
npm install
```

### 2. Subir o Neo4j

```bash
docker compose up -d
```

Neo4j Browser:

```text
http://localhost:7474/browser/
```

Login:

```text
usuario: neo4j
senha: password
```

### 3. Popular o banco

```bash
npm run seed:neo4j
```

Esse comando cria:

- 8 usuarios;
- 10 amizades, salvas nos dois sentidos;
- 5 posts;
- 4 paginas;
- curtidas em posts;
- paginas seguidas.

### 4. Rodar a API

```bash
npm run dev
```

API:

```text
http://localhost:3333
```

Teste:

```http
GET http://localhost:3333/check
```

## Endpoints Principais

Listar usuarios:

```http
GET http://localhost:3333/usuarios/
```

Popular o grafo pela API:

```http
POST http://localhost:3333/usuarios/seed
```

Criar usuario:

```http
POST http://localhost:3333/usuarios/
Content-Type: application/json

{
  "nome": "Ana",
  "email": "ana@email.com"
}
```

Criar amizade:

```http
POST http://localhost:3333/usuarios/ana/amigos/bruno
```

Ver rede de um usuario:

```http
GET http://localhost:3333/usuarios/ana/rede?profundidade=2
```

Receber recomendacoes de amizade:

```http
GET http://localhost:3333/usuarios/ana/recomendacoes?limite=5
```

## Exemplo de Resposta da Recomendacao

```json
{
  "recomendacoes": [
    {
      "pontuacao": 9,
      "motivo": "Amigos em comum, posts curtidos em comum e paginas seguidas em comum",
      "pesos": {
        "amigoEmComum": 3,
        "postEmComum": 2,
        "paginaEmComum": 1
      }
    }
  ]
}
```

## Consultas Cypher para Demonstracao

Ver todos os tipos de relacao existentes:

```cypher
MATCH ()-[r]->()
RETURN type(r) AS tipoRelacao, count(r) AS quantidade
ORDER BY tipoRelacao
```

Ver grafo de usuarios e amizades:

```cypher
MATCH p = (:Usuario)-[:AMIGO]->(:Usuario)
RETURN p
```

Ver posts curtidos:

```cypher
MATCH p = (:Usuario)-[:CURTIU]->(:Post)
RETURN p
```

Ver paginas seguidas:

```cypher
MATCH p = (:Usuario)-[:SEGUE_PAGINA]->(:Pagina)
RETURN p
```

Consulta principal de recomendacao:

```cypher
MATCH (usuario:Usuario { id: 'ana' })
MATCH (sugestao:Usuario)
WHERE sugestao.id <> usuario.id
  AND NOT (usuario)-[:AMIGO]->(sugestao)

OPTIONAL MATCH (usuario)-[:AMIGO]->(amigoEmComum:Usuario)-[:AMIGO]->(sugestao)
WITH usuario, sugestao, collect(DISTINCT amigoEmComum.nome) AS amigosEmComum

OPTIONAL MATCH (usuario)-[:CURTIU]->(postEmComum:Post)<-[:CURTIU]-(sugestao)
WITH usuario, sugestao, amigosEmComum, collect(DISTINCT postEmComum.titulo) AS postsEmComum

OPTIONAL MATCH (usuario)-[:SEGUE_PAGINA]->(paginaEmComum:Pagina)<-[:SEGUE_PAGINA]-(sugestao)
WITH sugestao, amigosEmComum, postsEmComum, collect(DISTINCT paginaEmComum.nome) AS paginasEmComum

WITH sugestao,
     amigosEmComum,
     postsEmComum,
     paginasEmComum,
     (size(amigosEmComum) * 3) +
     (size(postsEmComum) * 2) +
     size(paginasEmComum) AS pontuacao
WHERE pontuacao > 0

RETURN sugestao.nome AS sugestao,
       pontuacao,
       amigosEmComum,
       postsEmComum,
       paginasEmComum
ORDER BY pontuacao DESC
```

## Diferenca para Banco Relacional

Em um banco relacional, as conexoes normalmente ficam distribuidas em tabelas e sao consultadas com joins.

Em um banco de grafos, a relacao e parte central do dado:

```text
Usuario - AMIGO -> Usuario
Usuario - CURTIU -> Post
Usuario - SEGUE_PAGINA -> Pagina
```

Isso torna mais natural consultar caminhos como:

```text
Usuario -> amigo -> sugestao
Usuario -> post <- outro usuario
Usuario -> pagina <- outro usuario
```

## Observacao sobre o Escopo

Este projeto foi criado com foco em aprendizado e demonstracao de grafos. A prioridade e explicar o modelo, as relacoes e as consultas Cypher, e nao construir uma API com arquitetura enterprise.

Mesmo assim, ele demonstra um caso real e explicavel de uso de grafos: recomendacao baseada em conexoes.

## Ideia Central

```text
O Neo4j encontra as conexoes.
A regra de negocio calcula a pontuacao.
A API retorna as sugestoes.
```

Esse e o ponto principal do projeto.
