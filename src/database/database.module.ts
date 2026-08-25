import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseInitializer } from './database.initializer';
import { ConfigService } from '@nestjs/config';
import { DatabaseInitializerModule } from './database-initializer.module';

@Module({
    imports: [
        DatabaseInitializerModule,
        TypeOrmModule.forRootAsync({
            imports: [DatabaseInitializerModule],
            inject: [ConfigService, DatabaseInitializer],
            useFactory: async (
                configService: ConfigService,
                databaseInitializer: DatabaseInitializer,
            ) => {
                await databaseInitializer.initialize();

                return {
                    type: 'postgres',
                    host: configService.getOrThrow<string>('DB_HOST'),
                    port: Number(configService.getOrThrow<string>('DB_PORT')),
                    username: configService.getOrThrow<string>('DB_USERNAME'),
                    password: configService.getOrThrow<string>('DB_PASSWORD'),
                    database: configService.getOrThrow<string>('DB_NAME'),
                    entities: [__dirname + '/../**/*.entity{.ts,.js}'],
                    synchronize: true,
                };
            },
        }),
    ],
    providers: [DatabaseInitializer],
})
export class DatabaseModule {}
