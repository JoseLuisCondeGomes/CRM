import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { DataSource, UpdateResult } from 'typeorm';
import { UpdateUserDto } from './dto/update-user.dto';
import { BusinessOportunities } from '../business-opportunities/entities/business-opportunities.entity';
import { Customer } from '../customers/entities/customer.entity';

type UpdatedUserResponse = Pick<
    User,
    'id' | 'name' | 'surnames' | 'email' | 'role'
>;

@Injectable()
export class UserService {
    constructor(private readonly dataSource: DataSource) {}

    async create(user: CreateUserDto) {
        try {
            await this.dataSource
                .createQueryBuilder()
                .insert()
                .into(User)
                .values([
                    {
                        id: crypto.randomUUID(),
                        name: user.name,
                        surnames: user.surnames,
                        email: user.email,
                        password: user.password,
                        role: user.role,
                        customers: [],
                    },
                ])
                .execute();
        } catch (error) {
            console.error(error);
        }
    }

    async findAll(): Promise<User[]> {
        try {
            const users: User[] = await this.dataSource
                .getRepository(User)
                .createQueryBuilder('user')
                .getMany();

            return users;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async findByUuid(uuid: string) {
        try {
            const user = await this.dataSource
                .getRepository(User)
                .createQueryBuilder('user')
                .where('user.id = :uuid', { uuid })
                .getOne();

            if (!user) {
                throw new NotFoundException(`User with id ${uuid} not found`);
            }

            return user;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async update(
        uuid: string,
        user: UpdateUserDto,
    ): Promise<UpdatedUserResponse> {
        try {
            const set: Partial<User> = {};

            if (user.name !== undefined) set.name = user.name;
            if (user.surnames !== undefined) set.surnames = user.surnames;
            if (user.email !== undefined) set.email = user.email;
            if (user.password !== undefined) set.password = user.password;
            if (user.role !== undefined) set.role = user.role;

            if (Object.keys(set).length === 0) {
                throw new BadRequestException(
                    'At least one field must be provided!',
                );
            }

            const result: UpdateResult = await this.dataSource
                .createQueryBuilder()
                .update(User)
                .set(set)
                .where('id = :uuid', { uuid })
                .returning(['id', 'name', 'surnames', 'email', 'role'])
                .execute();

            const [updated] = result.raw as UpdatedUserResponse[];

            if (!updated) {
                throw new NotFoundException(`User with id ${uuid} not found`);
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
                const user = await manager
                    .createQueryBuilder(User, 'user')
                    .select('user.id')
                    .where('user.id = :uuid', { uuid })
                    .getOne();

                if (!user) {
                    throw new NotFoundException(
                        `User with id ${uuid} not found`,
                    );
                }

                const customers = await manager
                    .createQueryBuilder(Customer, 'customer')
                    .select('customer.id')
                    .where('customer.user = :uuid', { uuid })
                    .getMany();

                const ids = customers.map((customer) => customer.id);

                if (ids.length > 0) {
                    await manager
                        .createQueryBuilder()
                        .delete()
                        .from(BusinessOportunities)
                        .where('customerId IN (:...ids)', { ids })
                        .execute();

                    await manager
                        .createQueryBuilder()
                        .delete()
                        .from(Customer)
                        .where('id IN (:...ids)', { ids })
                        .execute();
                }

                await manager
                    .createQueryBuilder()
                    .delete()
                    .from(User)
                    .where('id = :uuid', { uuid })
                    .execute();
            });
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
}
