import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { ConfigurationModule } from './config/config.module';
import { UserModule } from './users/users.module';
import { CustomerModule } from './customers/customer.module';
import { BusinessOpportunitiesModule } from './business-opportunities/business-opportunities.module';

@Module({
    imports: [
        ConfigurationModule,
        DatabaseModule,
        UserModule,
        CustomerModule,
        BusinessOpportunitiesModule,
    ],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule {}
