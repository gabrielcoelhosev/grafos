import neo4j from 'neo4j-driver';

const driver = neo4j.driver(
    process.env.NEO4J_URI || 'bolt://localhost:7687',
    neo4j.auth.basic(
        process.env.NEO4J_USER || 'neo4j',
        process.env.NEO4J_PASSWORD || 'password',
    ),
);

const database = process.env.NEO4J_DATABASE || 'neo4j';

async function run(mode, cypher, params = {}) {
    const session = driver.session({ database });

    try {
        if (mode === 'write') {
            return await session.executeWrite((transaction) => transaction.run(cypher, params));
        }

        return await session.executeRead((transaction) => transaction.run(cypher, params));
    } finally {
        await session.close();
    }
}

function valueToJson(value) {
    if (neo4j.isInt(value)) {
        return value.inSafeRange() ? value.toNumber() : value.toString();
    }

    if (Array.isArray(value)) {
        return value.map(valueToJson);
    }

    if (value && typeof value === 'object') {
        if (typeof value.toString === 'function' && value.constructor.name.includes('Date')) {
            return value.toString();
        }

        return Object.fromEntries(
            Object.entries(value).map(([key, item]) => [key, valueToJson(item)]),
        );
    }

    return value;
}

function propertiesToJson(properties) {
    return Object.fromEntries(
        Object.entries(properties).map(([key, value]) => [key, valueToJson(value)]),
    );
}

function nodeToJson(node) {
    return {
        id: node.identity.toString(),
        labels: node.labels,
        properties: propertiesToJson(node.properties),
    };
}

function relationshipToJson(relationship) {
    return {
        id: relationship.identity.toString(),
        type: relationship.type,
        start: relationship.start.toString(),
        end: relationship.end.toString(),
        properties: propertiesToJson(relationship.properties),
    };
}

export const neo4jHelper = {
    read(cypher, params) {
        return run('read', cypher, params);
    },

    write(cypher, params) {
        return run('write', cypher, params);
    },

    nodeToJson,
    relationshipToJson,

    int(value) {
        return neo4j.int(value);
    },

    close() {
        return driver.close();
    },
};
