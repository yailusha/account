import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransactionController } from './transaction.controller';
import { TransactionEntity } from './entities/transaction.entity';
import { TransactionRepository } from './transaction.repository';
import { TransactionService } from './transaction.service';
import { AccountModule } from '../../internal/account/account.module';
import { KafkaModule } from '../../config/kafka/kafka.module';
import { TransactionKafkaController } from './transaction.kafka-controller';

@Module({
    imports: [
        TypeOrmModule.forFeature([TransactionEntity]),
        AccountModule,
        KafkaModule,
    ],
    controllers: [
        TransactionController,
        TransactionKafkaController,
    ],
    providers: [TransactionRepository, TransactionService],
})
export class TransactionModule { }