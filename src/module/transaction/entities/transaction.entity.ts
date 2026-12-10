import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { AbstractEntity } from '../../database/abstract.entity';
import { TransactionStatus, TransactionType } from '../transaction.types';

@Index('UQ_transaction_source_transaction_id', ['sourceTransactionId'], { unique: true })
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

    @Column('varchar', { name: 'recipient_id', nullable: true })
    recipientId?: string;

    @Column('varchar', { name: 'source_transaction_id', nullable: true })
    sourceTransactionId?: string;
}