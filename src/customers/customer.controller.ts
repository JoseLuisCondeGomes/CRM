import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Patch,
    Post,
} from '@nestjs/common';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { CustomerService } from './customer.service';
import { Customer } from './entities/customer.entity';
import { UpdateCustomerDto } from './dto/update-customer.dto';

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

    @Patch(':uuid')
    async updateCustomer(
        @Param('uuid') uuid: string,
        @Body() updateCustomerDto: UpdateCustomerDto,
    ) {
        await this.customerService.update(uuid, updateCustomerDto);
    }

    @Delete(':uuid')
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('uuid') uuid: string): Promise<void> {
        await this.customerService.remove(uuid);
    }
}
