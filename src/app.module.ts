import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { ConfigurationModule } from './config/config.module';

@Module({
    imports: [ConfigurationModule, DatabaseModule],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule {}
