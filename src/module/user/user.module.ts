import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from './entities/user.entity';
import { DatabaseModule } from '../database/database.module';
import { UserRepository } from './user.repository';
import { RedisModule } from '../../config/redis.module';
import { KafkaModule } from '../../config/kafka/kafka.module';


@Module({
  imports: [
      TypeOrmModule.forFeature([UserEntity]),
      DatabaseModule,
      RedisModule,
      KafkaModule,
  ],
  controllers: [UserController],
  providers: [UserService, UserRepository],
})
export class UserModule {}
