import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { Customer } from './entities/customer.entity';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { UpdateResult } from 'typeorm/browser';
import { BusinessOportunities } from '../business-opportunities/entities/business-opportunities.entity';

type UpdatedCustomerResponse = Pick<
    Customer,
    'id' | 'name' | 'surnames' | 'address' | 'birthDate' | 'user'
>;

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

    async update(
        uuid: string,
        customer: UpdateCustomerDto,
    ): Promise<UpdatedCustomerResponse> {
        try {
            const set: Partial<Customer> = {};

            if (customer.name !== undefined) set.name = customer.name;
            if (customer.surnames !== undefined)
                set.surnames = customer.surnames;
            if (customer.address !== undefined) set.address = customer.address;
            if (customer.birthDate !== undefined)
                set.birthDate = new Date(customer.birthDate);
            if (customer.userUuid !== undefined)
                set.user = { id: customer.userUuid } as Customer['user'];

            if (Object.keys(set).length === 0) {
                throw new BadRequestException(
                    'At least one field must be provided!',
                );
            }

            const result: UpdateResult = await this.dataSource
                .createQueryBuilder()
                .update(Customer)
                .set(set)
                .where('id = :uuid', { uuid })
                .returning([
                    'id',
                    'name',
                    'surnames',
                    'adress',
                    'birthdate',
                    'user',
                ])
                .execute();

            const [updated] = result.raw as UpdatedCustomerResponse[];

            if (!updated) {
                throw new NotFoundException(
                    `Customer with id ${uuid} not found`,
                );
            }

            return updated;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async remove(uuid: string): Promise<void> {
        try {
            await this.dataSource.transaction(async (manager) => {
                const customer = await manager
                    .createQueryBuilder(Customer, 'customer')
                    .select('customer.id')
                    .where('customer.id = :uuid', { uuid })
                    .getOne();

                if (!customer) {
                    throw new NotFoundException(
                        `Customer with id ${uuid} not found`,
                    );
                }

                await manager
                    .createQueryBuilder()
                    .delete()
                    .from(BusinessOportunities)
                    .where('id = :uuid', { uuid })
                    .execute();

                await manager
                    .createQueryBuilder()
                    .delete()
                    .from(Customer)
                    .where('id = :uuid', { uuid })
                    .execute();
            });
        } catch (error) {
            console.error(error);
        }
    }
}
