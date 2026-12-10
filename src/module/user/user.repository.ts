import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from './entities/user.entity';
import { DeepPartial, Repository, SelectQueryBuilder } from 'typeorm';
import { FindUserParams, CheckExistUserParams, ChangeBalanceParams } from './user.types';

export class UserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async createUser<T extends DeepPartial<UserEntity>>(
    entity: T,
  ): Promise<UserEntity> {
    return this.userRepository.save(entity);
  }

  async findById(userId: string): Promise<UserEntity | null> {
    return this.userRepository.findOneBy({ userId });
  }

  async updateUser(params: DeepPartial<UserEntity>): Promise<void> {
    await this.userRepository.update({ userId: params.userId }, params);
  }

  async deleteUser(id: string): Promise<void> {
    await this.userRepository.update({ userId: id }, { isDeleted: true});
  }

  async checkExistUser(
    params: CheckExistUserParams,
    alias = 'user',
  ): Promise<boolean> {
    const query = this.userRepository.createQueryBuilder(alias);

    query.where('user.login = :login', { login: params.login });
    query.orWhere('user.phone = :phone', { phone: params.phone });
    const result = await query.getOne();
    return result ? true : false;
  }
    private qb(
        params: FindUserParams = {},
        alias = 'user',
    ): SelectQueryBuilder<UserEntity> {
        const query = this.userRepository.createQueryBuilder(alias);
        const phones = params.phones == null
            ? []
            : Array.isArray(params.phones)
                ? params.phones
                : [params.phones];

        if (params.userIds?.length) {
            query.andWhere(`${alias}.userId IN (:...userIds)`, {
                userIds: params.userIds,
            });
        }

        if (phones.length) {
            query.andWhere(`${alias}.phone IN (:...phones)`, { phones });
        }

        if (params.take !== undefined) {
            query.take(params.take);
        }

        if (params.skip !== undefined) {
            query.skip(params.skip);
        }

        return query;
    }

    async findAndCount(
        params: FindUserParams = {},
    ): Promise<{ items: UserEntity[]; total: number }> {
        const [items, total] = await this.qb(params).getManyAndCount();
        return { items, total };
    }

  async findByLogin(login: string): Promise<UserEntity | null> {
    return this.userRepository.findOneBy({ login, isDeleted: false });
  }

  async changeBalance(params: ChangeBalanceParams): Promise<void> {
    const { userId, balance } = params;
    await this.userRepository.update({ userId }, { balance });
  }
}
