import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { AccountModule } from '../internal/account/account.module';
import { ConfigModule } from '@nestjs/config';
import { RedisModule } from '../config/redis.module';

@Module({
  imports: [
    AuthModule,
    AccountModule,
    ConfigModule.forRoot({
      envFilePath: '.env.auth',
      isGlobal: true,
    }),
    RedisModule,
  ],
  controllers: [],
  providers: [],
})

export class AppModule {}
