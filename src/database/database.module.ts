import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { checkIfDatabaseExists } from './database.initializer';

@Module({
    imports: [
        TypeOrmModule.forRootAsync({
            useFactory: async () => {
                await checkIfDatabaseExists();

                return {
                    type: 'postgres',
                    host: process.env.DB_HOST,
                    port: Number(process.env.DB_PORT),
                    username: process.env.DB_USERNAME,
                    password: process.env.DB_PASSWORD,
                    database: process.env.DB_NAME,
                    autoLoadEntities: true,
                    entities: [__dirname + '/**/*.entity{.ts,.js}'],
                    synchronize: true,
                };
            },
        }),
    ],
})
export class DatabaseModule {}
