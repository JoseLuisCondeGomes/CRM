import { Body, Controller, Post } from '@nestjs/common';
import { BusinessOpportunitiesService } from './business-opportunities.service';
import { CreateBusinessOpportunitiesDto } from './dto/create-business-opportunities.dto';

@Controller('business-opportunities')
export class BusinessOpportunitiesController {
    constructor(
        private businessOpportunitiesService: BusinessOpportunitiesService,
    ) {}

    @Post()
    async create(
        @Body() createBusinessOportunitiesDto: CreateBusinessOpportunitiesDto,
    ) {
        await this.businessOpportunitiesService.create(
            createBusinessOportunitiesDto,
        );
    }
}
