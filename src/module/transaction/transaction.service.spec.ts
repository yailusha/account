import { Test } from '@nestjs/testing';
import { getDataSourceToken } from '@nestjs/typeorm';
import { TransactionService } from './transaction.service';
import { TransactionRepository } from './transaction.repository';
import { InternalAccountService } from '../../internal/account/account.service';
import { KafkaService } from '../../config/kafka/kafka.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { TransactionEntity } from './entities/transaction.entity';
import { BalanceChangedStatus, EventBalanceChangedData, EventNameEnum, TransactionType } from './transaction.types';

describe('TransactionService', () => {
    const repositoryMock = {
        createTransaction: jest.fn(),
        findById: jest.fn(),
        updateStatus: jest.fn(),
        findBySourceTransactionId: jest.fn(),
        sourceTransactionId: 'withdrawal-id',
    };

    const kafkaMock = {
        produce: jest.fn(),
    };

    let service: TransactionService;

    beforeEach(async () => {
        jest.clearAllMocks();

        const moduleRef = await Test.createTestingModule({
            providers: [
                TransactionService,
                { provide: TransactionRepository, useValue: repositoryMock },
                { provide: InternalAccountService, useValue: {} },
                { provide: KafkaService, useValue: kafkaMock },
                { provide: getDataSourceToken(), useValue: {} },
            ],
        }).compile();

        service = moduleRef.get(TransactionService);
    });

    it('сначала публикует только списание для перевода', async () => {
        const withdrawal = {
            id: 'withdrawal-id',
            userId: 'sender-id',
            amount: '-100',
            type: TransactionType.WITHDRAWL,
            recipientId: 'recipient-id',
        } as TransactionEntity;

        repositoryMock.createTransaction.mockResolvedValue(withdrawal);
        kafkaMock.produce.mockResolvedValue(undefined);

        const params: CreateTransactionDto = {
            userId: 'sender-id',
            recipient: 'recipient-id',
            amount: '100',
            transactionType: TransactionType.TRANSFER,
        };

        await service.create(params);

        expect(repositoryMock.createTransaction).toHaveBeenCalledTimes(1);
        expect(repositoryMock.createTransaction).toHaveBeenCalledWith({
            userId: 'sender-id',
            amount: '-100',
            type: TransactionType.WITHDRAWL,
            recipientId: 'recipient-id',
        });

        expect(kafkaMock.produce).toHaveBeenCalledTimes(1);
        expect(kafkaMock.produce).toHaveBeenCalledWith({
            eventName: EventNameEnum.TransactionSaved,
            data: {
                userId: 'sender-id',
                amount: '100',
                transactionId: 'withdrawal-id',
                transactionType: TransactionType.WITHDRAWL,
            },
        });
    });

    it('не зачисляет деньги получателю, если списание завершилось ошибкой', async () => {
        repositoryMock.findById.mockResolvedValue({
            id: 'withdrawal-id',
            userId: 'sender-id',
            recipientId: 'recipient-id',
            amount: '-100',
            type: TransactionType.WITHDRAWL,
        } as TransactionEntity);

        const message: EventBalanceChangedData = {
            transactionId: 'withdrawal-id',
            status: BalanceChangedStatus.FAILED,
        };

        await service.updateStatus(message);

        expect(repositoryMock.createTransaction).not.toHaveBeenCalled();
        expect(kafkaMock.produce).not.toHaveBeenCalled();
    });

    it('создает зачисление получателю после успешного списания', async () => {
        repositoryMock.findById.mockResolvedValue({
            id: 'withdrawal-id',
            userId: 'sender-id',
            recipientId: 'recipient-id',
            amount: '-100',
            type: TransactionType.WITHDRAWL,
        } as TransactionEntity);

        repositoryMock.createTransaction.mockResolvedValue({
            id: 'deposit-id',
            userId: 'recipient-id',
            amount: '100',
            type: TransactionType.DEPOSIT,
        } as TransactionEntity);

        const message: EventBalanceChangedData = {
            transactionId: 'withdrawal-id',
            status: BalanceChangedStatus.COMPLETED,
        };

        repositoryMock.findBySourceTransactionId.mockResolvedValue(null);

        await service.updateStatus(message);

        expect(repositoryMock.createTransaction).toHaveBeenCalledWith({
            userId: 'recipient-id',
            amount: '100',
            type: TransactionType.DEPOSIT,
            sourceTransactionId: 'withdrawal-id',
        });

        expect(kafkaMock.produce).toHaveBeenCalledWith({
            eventName: EventNameEnum.TransactionSaved,
            data: {
                userId: 'recipient-id',
                amount: '100',
                transactionId: 'deposit-id',
                transactionType: TransactionType.DEPOSIT,
            },
        });
    });
});