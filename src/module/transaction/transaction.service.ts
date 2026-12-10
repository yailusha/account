import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { TransactionRepository } from './transaction.repository';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { GetTransactionsFilterDto } from './dto/get-transactions-filter.dto';
import { TransactionDto } from './dto/transaction.dto';
import { TransactionEntity } from './entities/transaction.entity';
import { InternalAccountService } from '../../internal/account/account.service';
import { KafkaService } from '../../config/kafka/kafka.service';
import {
    BalanceChangedStatus,
    EventBalanceChangedData,
    EventNameEnum,
    EventTransactionSavedData,
    TransactionStatus,
    TransactionType,
} from './transaction.types';

@Injectable()
export class TransactionService {
    constructor(
        private readonly transactionRepository: TransactionRepository,
        @InjectDataSource() private readonly dataSource: DataSource,
        private readonly internalAccountService: InternalAccountService,
        private readonly kafkaService: KafkaService,
    ) { }

    async create(params: CreateTransactionDto): Promise<void> {
        const { userId, amount, transactionType, recipient } = params;

        if (transactionType === TransactionType.TRANSFER) {
            if (!recipient) {
                throw new BadRequestException('Recipient is required for transfer transactions');
            }

            if (recipient === userId) {
                throw new BadRequestException('Cannot transfer to the same user');
            }

            return this.createTransferTransaction(params);
        }

        const transaction = await this.transactionRepository.createTransaction({
            userId,
            amount,
            type: transactionType,
        });

        const data: EventTransactionSavedData = {
            userId,
            amount,
            transactionId: transaction.id,
            transactionType,
        };

        await this.kafkaService.produce({
            eventName: EventNameEnum.TransactionSaved,
            data,
        });
    }

    private async createTransferTransaction(
        params: CreateTransactionDto,
    ): Promise<void> {
        const { userId, amount } = params;
        const recipientId = params.recipient!;

        const withdrawal = await this.transactionRepository.createTransaction({
            userId,
            amount: '-' + amount,
            type: TransactionType.WITHDRAWL,
            recipientId,
        });

        await this.kafkaService.produce({
            eventName: EventNameEnum.TransactionSaved,
            data: {
                userId,
                amount,
                transactionId: withdrawal.id,
                transactionType: TransactionType.WITHDRAWL,
            },
        });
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

    async updateStatus(params: EventBalanceChangedData): Promise<void> {
        const { transactionId, status } = params;
        const transaction = await this.transactionRepository.findById(transactionId);

        if (!transaction) {
            throw new NotFoundException('Transaction not found');
        }

        const transactionStatus =
            status === BalanceChangedStatus.COMPLETED
                ? TransactionStatus.COMPLETED
                : TransactionStatus.FAILED;

        await this.transactionRepository.updateStatus(
            transactionId,
            transactionStatus,
        );

        if (
            transactionStatus !== TransactionStatus.COMPLETED ||
            transaction.type !== TransactionType.WITHDRAWL ||
            !transaction.recipientId
        ) {
            return;
        }

        const existingDeposit =
            await this.transactionRepository.findBySourceTransactionId(transaction.id);

        if (existingDeposit) {
            return;
        }

        const deposit = await this.transactionRepository.createTransaction({
            userId: transaction.recipientId,
            amount: transaction.amount.startsWith('-')
                ? transaction.amount.slice(1)
                : transaction.amount,
            type: TransactionType.DEPOSIT,
            sourceTransactionId: transaction.id,
        });

        const depositData: EventTransactionSavedData = {
            userId: deposit.userId,
            amount: deposit.amount,
            transactionId: deposit.id,
            transactionType: TransactionType.DEPOSIT,
        };

        await this.kafkaService.produce({
            eventName: EventNameEnum.TransactionSaved,
            data: depositData,
        });
    }
}