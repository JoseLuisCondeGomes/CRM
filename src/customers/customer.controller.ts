import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { CustomerService } from './customer.service';
import { Customer } from './entities/customer.entity';

@Controller('customers')
export class CustomerController {
    constructor(private customerService: CustomerService) {}

    @Post()
    async create(@Body() createCustomerDto: CreateCustomerDto) {
        await this.customerService.create(createCustomerDto);
    }

    @Get()
    async getAll(): Promise<Customer[]> {
        return await this.customerService.findAll();
    }

    @Get(':uuid')
    async getByUuid(@Param('uuid') uuid: string): Promise<Customer> {
        return await this.customerService.findByUuid(uuid);
    }
}
