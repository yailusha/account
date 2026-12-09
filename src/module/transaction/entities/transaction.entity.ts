import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { AbstractEntity } from '../../database/abstract.entity';
import { TransactionStatus } from '../transaction.types';
import { TransactionType } from '../transaction.types';

@Entity({ name: 'transaction' })
export class TransactionEntity extends AbstractEntity {
    @PrimaryGeneratedColumn('uuid', { name: 'transaction_id' })
    id: string;

    @Column('varchar', { nullable: false })
    userId: string;

    @Column('varchar', { nullable: false })
    amount: string;

    @Column('enum', {
        comment: 'Тип транзакции',
        name: 'type',
        nullable: false,
        enum: TransactionType,
    })
    type: TransactionType;

    @Column('enum', {
        comment: 'Статус транзакции',
        name: 'status',
        nullable: false,
        enum: TransactionStatus,
        default: TransactionStatus.INPROGRESS,
    })
    status?: TransactionStatus;
}