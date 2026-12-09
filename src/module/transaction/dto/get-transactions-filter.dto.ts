import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type, Expose } from 'class-transformer';
import {
    IsArray,
    IsEnum,
    IsInt,
    IsOptional,
    IsString,
    Min,
} from 'class-validator';
import { TransactionType } from '../transaction.types';
import { TransactionStatus } from '../transaction.types';

export class GetTransactionsFilterDto {
    @ApiPropertyOptional({ type: [String] })
    @Transform(({ value }) =>
        value === undefined ? undefined : Array.isArray(value) ? value : [value],
    )
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    @Expose()
    ids?: string[];

    @ApiPropertyOptional({ type: [String] })
    @Transform(({ value }) =>
        value === undefined ? undefined : Array.isArray(value) ? value : [value],
    )
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    @Expose()
    userIds?: string[];

    @ApiPropertyOptional({ type: [String] })
    @Transform(({ value }) =>
        value === undefined ? undefined : Array.isArray(value) ? value : [value],
    )
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    @Expose()
    amounts?: string[];

    @ApiPropertyOptional({ enum: TransactionType })
    @IsOptional()
    @IsEnum(TransactionType)
    @Expose()
    type?: TransactionType;

    @ApiPropertyOptional({ type: Number, example: 20 })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    @Expose()
    take?: number;

    @ApiPropertyOptional({ type: Number, example: 0 })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    @Expose()
    skip?: number;

    @ApiPropertyOptional({
        description: 'Статус транзакции',
        enum: TransactionStatus,
    })
    @Expose()
    @IsOptional()
    @IsEnum(TransactionStatus)
    status?: TransactionStatus;
}