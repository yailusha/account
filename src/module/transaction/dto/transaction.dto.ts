import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { IsEnum, IsString } from 'class-validator';
import { TransactionType } from '../transaction.types';
import { TransactionStatus } from '../transaction.types';

export class TransactionDto {
    @ApiProperty({ description: 'Идентификатор транзакции' })
    @IsString()
    @Expose()
    id!: string;

    @ApiProperty({ description: 'Идентификатор пользователя' })
    @IsString()
    @Expose()
    userId!: string;

    @ApiProperty({ description: 'Сумма в копейках' })
    @IsString()
    @Expose()
    amount!: string;

    @ApiProperty({ enum: TransactionType })
    @IsEnum(TransactionType)
    @Expose()
    type!: TransactionType;

    @ApiProperty({
        description: 'Статус транзакции',
        required: false,
        enum: TransactionStatus,
    })
    @Expose()
    @IsEnum(TransactionStatus)
    status?: TransactionStatus;
}