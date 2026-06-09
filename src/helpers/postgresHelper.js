import pg from 'pg';

const { Pool } = pg;

const pool = new Pool({
    host: process.env.POSTGRES_HOST || 'localhost',
    port: Number(process.env.POSTGRES_PORT) || 5432,
    database: process.env.POSTGRES_DB || 'grafos',
    user: process.env.POSTGRES_USER || 'postgres',
    password: process.env.POSTGRES_PASSWORD || 'grafos',
});

export const postgresHelper = {
    query(text, params) {
        return pool.query(text, params);
    },

    getPool() {
        return pool;
    },

    close() {
        return pool.end();
    },
};
