import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { Customer } from './entities/customer.entity';

@Injectable()
export class CustomerService {
    constructor(private readonly dataSource: DataSource) {}

    async create(customer: CreateCustomerDto) {
        try {
            await this.dataSource
                .createQueryBuilder()
                .insert()
                .into(Customer)
                .values([
                    {
                        id: crypto.randomUUID(),
                        name: customer.name,
                        surnames: customer.surnames,
                        address: customer.address,
                        birthDate: customer.birthDate,
                        user: { id: customer.userUuid },
                    },
                ])
                .execute();
        } catch (error) {
            console.error(error);
        }
    }

    async findAll(): Promise<Customer[]> {
        try {
            const customers: Customer[] = await this.dataSource
                .getRepository(Customer)
                .createQueryBuilder('customers')
                .getMany();

            return customers;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async findByUuid(uuid: string) {
        try {
            const customer = await this.dataSource
                .getRepository(Customer)
                .createQueryBuilder('customer')
                .where('customer.id = :uuid', { uuid })
                .getOne();

            if (!customer) {
                throw new NotFoundException(`User with id ${uuid} not found`);
            }

            return customer;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
}
