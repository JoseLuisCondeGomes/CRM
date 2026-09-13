import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    OneToMany,
    JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { BusinessOportunities } from '../../business-opportunities/entities/business-opportunities.entity';

@Entity('customers')
export class Customer {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    name: string;

    @Column()
    surnames: string;

    @Column()
    address: string;

    @Column({ type: 'date' })
    birthDate: Date;

    @ManyToOne(() => User, (user) => user.customers)
    @JoinColumn({ name: 'user_id' })
    user: User;

    @OneToMany(
        () => BusinessOportunities,
        (businessOportunities) => businessOportunities.customer,
    )
    @JoinColumn({ name: 'business_oportunities_id' })
    businessOportunities: BusinessOportunities[];
}
