import { Module } from '@nestjs/common';
import { BusinessOpportunitiesController } from './business-opportunities.controller';
import { BusinessOpportunitiesService } from './business-opportunities.service';

@Module({
    controllers: [BusinessOpportunitiesController],
    providers: [BusinessOpportunitiesService],
})
export class BusinessOpportunitiesModule {}
