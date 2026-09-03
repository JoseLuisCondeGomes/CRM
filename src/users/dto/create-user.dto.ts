import { UserRole } from '../entities/user.entity';

export class CreateUserDto {
    name: string;
    surnames: string;
    email: string;
    password: string;
    role: UserRole;
}
