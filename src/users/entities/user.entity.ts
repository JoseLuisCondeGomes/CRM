import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    OneToMany,
    JoinColumn,
} from 'typeorm';
import { Customer } from '../../customers/entities/customer.entity';

export enum UserRole {
    USER = 1,
    ADMIN = 2,
}

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    name: string;

    @Column()
    surnames: string;

    @Column({ unique: true })
    email: string;

    @Column()
    password: string;

    @Column({
        type: 'int',
        default: UserRole.USER,
    })
    role: UserRole;

    @OneToMany(() => Customer, (customer) => customer.user)
    @JoinColumn({ name: 'customer_id' })
    customers: Customer[];
}
