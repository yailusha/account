import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, EntityManager, Repository } from 'typeorm';
import { TransactionEntity } from './entities/transaction.entity';
import { FindTransactionParams, TransactionStatus } from './transaction.types';


@Injectable()
export class TransactionRepository {
    constructor(
        @InjectRepository(TransactionEntity)
        private readonly repository: Repository<TransactionEntity>,
    ) { }

    async createTransaction(
        entity: DeepPartial<TransactionEntity>,
        manager?: EntityManager,
    ): Promise<TransactionEntity> {
        const repository = manager
            ? manager.getRepository(TransactionEntity)
            : this.repository;

        return repository.save(entity);
    }

    async findById(id: string): Promise<TransactionEntity | null> {
        return this.repository.findOneBy({ id });
    }

    async findByParams(
        params: FindTransactionParams,
    ): Promise<{ items: TransactionEntity[]; total: number }> {
        const { userIds, ids, amounts, type, take, skip, status } = params;

        const query = this.repository.createQueryBuilder('transaction');

        if (userIds?.length) {
            query.andWhere('transaction.userId IN (:...userIds)', { userIds });
        }

        if (ids?.length) {
            query.andWhere('transaction.id IN (:...ids)', { ids });
        }

        if (amounts?.length) {
            query.andWhere('transaction.amount IN (:...amounts)', { amounts });
        }

        if (type) {
            query.andWhere('transaction.type = :type', { type });
        }

        if (take !== undefined) {
            query.take(take);
        }

        if (skip !== undefined) {
            query.skip(skip);
        }

        if (status) {
            query.andWhere('transaction.status = :status', { status });
        }

        const [items, total] = await query.getManyAndCount();
        return { items, total };
    }

    async updateStatus(id: string, status: TransactionStatus): Promise<void> {
        await this.repository.update({ id }, { status });
    }
}