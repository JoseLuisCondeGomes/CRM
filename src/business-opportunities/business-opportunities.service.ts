import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateBusinessOpportunitiesDto } from './dto/create-business-opportunities.dto';
import { BusinessOportunities } from './entities/business-opportunities.entity';

@Injectable()
export class BusinessOpportunitiesService {
    constructor(private readonly dataSource: DataSource) {}

    async create(businessOpportunity: CreateBusinessOpportunitiesDto) {
        try {
            await this.dataSource
                .createQueryBuilder()
                .insert()
                .into(BusinessOportunities)
                .values([
                    {
                        id: crypto.randomUUID(),
                        name: businessOpportunity.name,
                        state: businessOpportunity.state,
                        creationDate: businessOpportunity.creationDate,
                        updateDate: businessOpportunity.updateDate,
                        customer: { id: businessOpportunity.customerUuid },
                    },
                ])
                .execute();
        } catch (error) {
            console.error(error);
        }
    }
}
