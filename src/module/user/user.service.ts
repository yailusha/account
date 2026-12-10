import * as crypto from 'crypto';
import * as argon from 'argon2';
import { Inject, ConflictException, Injectable, NotFoundException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRepository } from './user.repository';
import GetUserFilterDto from './dto/get-users-filter.dto';
import { UserDto } from './dto/user.dto';
import { SignInDto } from '../auth/dto/sign-in.dto';
import { REDIS_TOKEN } from '../../config/redis/redis.constant';
import Redis from 'ioredis';
import { ChangeBalanceDto } from './dto/change-balance.dto';
import { BalanceChangedStatus, EventBalanceChangedData, EventNameEnum, TransactionType } from './user.types';
import { KafkaService } from '../../config/kafka/kafka.service';
import { EventTransactionSavedData } from '../transaction/transaction.types';

@Injectable()
export class UserService {
  constructor(
    @Inject(REDIS_TOKEN) private readonly redis: Redis,
    private readonly userRepository: UserRepository,
    private readonly kafkaService: KafkaService,
  ) {}

  async create(user: CreateUserDto): Promise<void> {
    const userExist = await this.userRepository.checkExistUser({
      phone: user.phone,
      login: user.login,
    });

    if (userExist) {
      throw new ConflictException('User already exist');
    }

    const salt = crypto.randomBytes(32);
    const hash = await argon.hash(user.password, { salt });

    await this.userRepository.createUser({
      passwordHash: hash,
      passwordSalt: salt.toString('hex'),
      ...user,
    });
  }

  async findAll(getUserFilterDto: GetUserFilterDto): Promise<{ items: UserDto[]; total: number }> {
    const { items: users, total } = await this.userRepository.findAndCount(getUserFilterDto);
    const dtos = users.map(user => new UserDto(user));
    return { items: dtos, total };
  }

  findOne(id: string) {
    return this.userRepository.findById(id);
  }

  update(id: string, updateUserDto: UpdateUserDto) {
    return this.userRepository.updateUser({ userId: id, ...updateUserDto });
  }

  async remove(id: string) {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.redis.del(user.login);

    return this.userRepository.deleteUser(id);
  }

  async verification({ login, password }: SignInDto): Promise<boolean> {
    const user = await this.userRepository.findByLogin(login);
    
    if (!user) {
      throw new NotFoundException('User not found');
    }

      return argon.verify(user.passwordHash, password);
   }

  async changeBalance(params: ChangeBalanceDto): Promise<void> {
    const { userId, amount, transactionType } = params;
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    let newBalance: number;

    const currentBalance = Number(user.balance);
    const operationAmount = Number(amount);

    if (!Number.isFinite(currentBalance)) {
      throw new InternalServerErrorException('Stored balance is not a valid number');
    }

    if (!Number.isFinite(operationAmount) || operationAmount <= 0) {
      throw new BadRequestException('Amount must be a positive number');
    }

    if (transactionType === TransactionType.DEPOSIT) {
      newBalance = currentBalance + operationAmount;
    } else if (transactionType === TransactionType.WITHDRAWL) {
      newBalance = currentBalance - operationAmount;
    } else {
        throw new BadRequestException('Invalid transaction type');
    }


    if (newBalance < 0) {
      throw new ConflictException('Insufficient funds');
    }

    await this.userRepository.changeBalance({
      userId,
      balance: newBalance.toString(),
    });
  }

  async changeBalanceFromEvent(
    params: EventTransactionSavedData,
  ): Promise<void> {
    const { userId, amount, transactionType, transactionId } = params;
    let status = BalanceChangedStatus.COMPLETED;

    try {
      const user = await this.userRepository.findById(userId);

      if (!user) {
        throw new NotFoundException('User not found');    
      }

      const currentBalance = Number(user.balance);
      const operationAmount = Number(amount);

      let newBalance = currentBalance;

      if (!Number.isFinite(currentBalance)) {
        throw new InternalServerErrorException('Stored balance is not a valid number');
      }

      if (!Number.isFinite(operationAmount) || operationAmount <= 0) {
        throw new BadRequestException('Amount must be a positive number');
      }

      if (transactionType === TransactionType.DEPOSIT) {
        newBalance = currentBalance + operationAmount;
      }

      if (transactionType === TransactionType.WITHDRAWL) {
        newBalance = currentBalance - operationAmount;
      }

      if (newBalance < 0) {
        throw new ConflictException('Insufficient funds');
      }

      await this.userRepository.changeBalance({
        userId,
        balance: newBalance.toString(),
      });
      } catch {
        status = BalanceChangedStatus.FAILED;
      }

      const data: EventBalanceChangedData = {
        transactionId,
        status,
      };

      await this.kafkaService.produce({
        eventName: EventNameEnum.BalanceChanged,
        data,
      });
  }
}
