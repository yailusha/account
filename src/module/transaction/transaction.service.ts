import {
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { TransactionRepository } from './transaction.repository';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { GetTransactionsFilterDto } from './dto/get-transactions-filter.dto';
import { TransactionDto } from './dto/transaction.dto';
import { TransactionType } from './transaction.types';
import { TransactionEntity } from './entities/transaction.entity';

@Injectable()
export class TransactionService {
    constructor(
        private readonly transactionRepository: TransactionRepository,
        @InjectDataSource() private readonly dataSource: DataSource,
    ) { }

    async create(params: CreateTransactionDto): Promise<void> {
        const { userId, amount, transactionType, recipient } = params;


        await this.transactionRepository.createTransaction({
            userId,
            amount,
            type: transactionType,
        });
    }

    private async createTransfer(
        params: CreateTransactionDto,
    ): Promise<void> {
        const { userId, amount, transactionType, recipient } = params;

        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();

        try {
            await queryRunner.startTransaction('READ COMMITTED');

            await this.transactionRepository.createTransaction(
                {
                    userId,
                    amount: `-${amount}`,
                    type: transactionType,
                },
                queryRunner.manager,
            );

            await this.transactionRepository.createTransaction(
                {
                    userId: recipient,
                    amount,
                    type: transactionType,
                },
                queryRunner.manager,
            );

            await queryRunner.commitTransaction();
        } catch (error: unknown) {
            if (queryRunner.isTransactionActive) {
                await queryRunner.rollbackTransaction();
            }
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    async getTransaction(id: string): Promise<TransactionDto> {
        const transaction = await this.transactionRepository.findById(id);

        if (!transaction) {
            throw new NotFoundException('Transaction not found');
        }

        return this.toDto(transaction);
    }

    async getTransactions(
        params: GetTransactionsFilterDto,
    ): Promise<{ items: TransactionDto[]; total: number }> {
        const result = await this.transactionRepository.findByParams(params);

        return {
            items: result.items.map(transaction => this.toDto(transaction)),
            total: result.total,
        };
    }

    private toDto(transaction: TransactionEntity): TransactionDto {
        return {
            id: transaction.id,
            userId: transaction.userId,
            amount: transaction.amount,
            type: transaction.type,
        };
    }
}