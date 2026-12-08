import * as crypto from 'crypto';
import * as argon from 'argon2';
import { Inject, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRepository } from './user.repository';
import GetUserFilterDto from './dto/get-users-filter.dto';
import { UserDto } from './dto/user.dto';
import { SignInDto } from '../auth/dto/sign-in.dto';
import { REDIS_TOKEN } from '../../config/redis/redis.constant';
import Redis from 'ioredis';
import { ChangeBalanceDto } from './dto/change-balance.dto';
import { TransactionType } from './user.types';

@Injectable()
export class UserService {
  constructor(
    @Inject(REDIS_TOKEN) private readonly redis: Redis,
    private readonly userRepository: UserRepository,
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

    if (transactionType === TransactionType.DEPOSIT) {
      newBalance = Number(user.balance) + Number(amount);
    } else {
      newBalance = Number(user.balance) - Number(amount);
    }

    if (newBalance < 0) {
      throw new ConflictException('Insufficient funds');
    }

    await this.userRepository.changeBalance({
      userId,
      balance: newBalance.toString(),
    });
  }
}
