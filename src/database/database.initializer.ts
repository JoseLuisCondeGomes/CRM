import { Client } from 'pg';

export async function checkIfDatabaseExists(): Promise<void> {
    const database = process.env.DB_NAME;

    if (!database) {
        throw new Error(`DB_NAME is not defined`);
    }

    const client = new Client({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        user: process.env.DB_USERNAME,
        password: process.env.DB_PASSWORD,
        database: 'postgres',
    });

    try {
        await client.connect();
        const result = await client.query(
            `SELECT 1 
            FROM pg_catalog.pg_database 
            WHERE datname = $1`,
            [database],
        );

        if (result.rowCount === 0) {
            await client.query(`CREATE DATABASE "${database}"`);
        }
    } catch (error) {
        console.error(error);
    } finally {
        await client.end();
    }
}
