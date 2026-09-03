import { Injectable } from '@nestjs/common';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { DataSource } from 'typeorm';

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
}
