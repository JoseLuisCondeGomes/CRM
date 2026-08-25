import { Module } from '@nestjs/common';
import { DatabaseInitializer } from './database.initializer';

@Module({
    providers: [DatabaseInitializer],
    exports: [DatabaseInitializer],
})
export class DatabaseInitializerModule {}
