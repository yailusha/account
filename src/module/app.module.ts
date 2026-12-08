import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { AccountModule as InternalAccountModule } from '../internal/account/account.module';
import { UserModule } from './user/user.module';
import { RedisModule } from '../config/redis.module';

const isAccount = process.env.APP_SERVICE === 'account';

@Module({
    imports: [
        ConfigModule.forRoot({
            envFilePath: isAccount ? '.env' : '.env.auth',
            isGlobal: true,
        }),
        ...(isAccount
            ? [UserModule, RedisModule]
            : [AuthModule, InternalAccountModule, RedisModule]),
    ],
})
export class AppModule { }