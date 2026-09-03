import { UserRole } from '../entities/user.entity';

export interface User {
    id: string;
    name: string;
    surname: string;
    email: string;
    role: UserRole;
}
