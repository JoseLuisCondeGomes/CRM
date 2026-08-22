import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
    imports: [
        TypeOrmModule.forRoot({
            type: 'postgres',
            host: process.env.DB_HOST,
            port: Number(process.env.BD_PORT),
            username: process.env.DB_USERNAME,
            password: process.env.PASSWORD,
            database: process.env.DB_NAME,
            autoLoadEntities: true,
            entities: [],
            synchronize: true,
        }),
    ],
})
export class DatabaseModule {}
