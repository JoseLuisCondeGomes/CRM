import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { DataSource, UpdateResult } from 'typeorm';
import { UpdateUserDto } from './dto/update-user.dto';

type UpdatedUserResponse = Pick<
    User,
    'id' | 'name' | 'surnames' | 'email' | 'role'
>;

@Injectable()
export class UserService {
    constructor(private readonly dataSouce: DataSource) {}

    async create(user: CreateUserDto) {
        try {
            await this.dataSouce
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
            const users: User[] = await this.dataSouce
                .getRepository(User)
                .createQueryBuilder('user')
                .getMany();

            return users;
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

            const result: UpdateResult = await this.dataSouce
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
}
