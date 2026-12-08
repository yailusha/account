import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { AbstractEntity } from '../../database/abstract.entity';
import { TransactionType } from '../transaction.types';

@Entity({ name: 'transaction' })
export class TransactionEntity extends AbstractEntity {
    @PrimaryGeneratedColumn('uuid', { name: 'transaction_id' })
    id: string;

    @Column('varchar', { nullable: false })
    userId: string;

    // Сумма хранится в копейках, например "15000" — это 150 рублей.
    @Column('varchar', { nullable: false })
    amount: string;

    @Column('enum', {
        name: 'type',
        enum: TransactionType,
        nullable: false,
    })
    type: TransactionType;
}