import { UserRole } from '../entities/user.entity';

export class UpdateUserDto {
    name?: string;
    surnames?: string;
    email?: string;
    password?: string;
    role?: UserRole;
}
