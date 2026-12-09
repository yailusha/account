import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { DatabaseModule } from './database/database.module';
import { TransactionModule } from './transaction/transaction.module';
import { AccountModule } from '../internal/account/account.module';
import { RedisModule } from '../config/redis.module';

const appService = process.env.APP_SERVICE;

const envFilePath =
    appService === 'account'
        ? '.env'
        : appService === 'transaction'
            ? '.env.transaction'
            : '.env.auth';

const serviceModules =
    appService === 'account'
        ? [UserModule]
        : appService === 'transaction'
            ? [DatabaseModule, TransactionModule]
            : [AuthModule, AccountModule, RedisModule];

@Module({
    imports: [
        ConfigModule.forRoot({
            envFilePath,
            isGlobal: true,
        }),
        ...serviceModules,
    ],
})
export class AppModule { }