import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { ConfigurationModule } from './config/config.module';
import { UserModule } from './users/users.module';
import { CustomerModule } from './customers/customer.module';

@Module({
    imports: [ConfigurationModule, DatabaseModule, UserModule, CustomerModule],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule {}
