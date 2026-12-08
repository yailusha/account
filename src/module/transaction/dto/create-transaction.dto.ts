import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { IsEnum, IsOptional, IsString, Matches } from 'class-validator';
import { TransactionType } from '../transaction.types';

export class CreateTransactionDto {
    @ApiProperty({ description: 'Идентификатор пользователя' })
    @IsString()
    @Expose()
    userId!: string;

    @ApiProperty({
        description: 'Сумма в копейках',
    })
    @IsString()
    @Matches(/^[1-9]\d*$/)
    @Expose()
    amount!: string;

    @ApiProperty({ enum: TransactionType })
    @IsEnum(TransactionType)
    @Expose()
    transactionType!: TransactionType;

    @ApiPropertyOptional({
        description: 'Идентификатор получателя для перевода',
    })
    @IsOptional()
    @IsString()
    @Expose()
    recipient?: string;
}