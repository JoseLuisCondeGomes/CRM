import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from 'pg';

@Injectable()
export class DatabaseInitializer {
    constructor(private readonly configService: ConfigService) {}

    async initialize() {
        const database = this.configService.get<string>('DB_NAME');

        if (!database) {
            throw new Error(`DB_NAME is not defined`);
        }

        const client = new Client({
            host: this.configService.get<string>('DB_HOST'),
            port: Number(this.configService.get<string>('DB_PORT')),
            user: this.configService.get<string>('DB_USERNAME'),
            password: this.configService.get<string>('DB_PASSWORD'),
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
}
