import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { IsEnum, IsString } from 'class-validator';
import { TransactionType } from '../user.types';

export class ChangeBalanceDto {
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
    transactionType!: TransactionType;
}