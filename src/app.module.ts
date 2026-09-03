import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { ConfigurationModule } from './config/config.module';
import { UserModule } from './users/users.module';

@Module({
    imports: [ConfigurationModule, DatabaseModule, UserModule],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule {}
