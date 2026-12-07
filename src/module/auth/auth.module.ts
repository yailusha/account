import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AccountModule } from '../../internal/account/account.module';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from '@nestjs/config';
import { RedisModule } from '../../config/redis.module';

@Module({
  imports: [AccountModule, JwtModule, ConfigModule, RedisModule],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}

