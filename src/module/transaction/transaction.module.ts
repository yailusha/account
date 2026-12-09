import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransactionController } from './transaction.controller';
import { TransactionEntity } from './entities/transaction.entity';
import { TransactionRepository } from './transaction.repository';
import { TransactionService } from './transaction.service';
import { InternalAccountService } from '../../internal/account/account.service';

@Module({
    imports: [
        TypeOrmModule.forFeature([TransactionEntity]),
        InternalAccountService,
    ],
    controllers: [TransactionController],
    providers: [TransactionRepository, TransactionService],
})
export class TransactionModule { }