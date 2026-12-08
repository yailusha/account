import { DataSource } from 'typeorm';
import migrations from '../module/database/migrations';
import { UserEntity } from '../module/user/entities/user.entity';
import * as dotenv from 'dotenv';
import { TransactionEntity } from '../module/transaction/entities/transaction.entity';

const envFile =
    process.env.APP_SERVICE === 'transaction'
        ? '.env.transaction'
        : process.env.APP_SERVICE === 'auth'
            ? '.env.auth'
            : '.env';

dotenv.config({ path: envFile, override: true });

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  port: +process.env.DB_PORT!,
    synchronize: false,
    entities: [UserEntity, TransactionEntity],
  migrations,
  migrationsRun: true,
  migrationsTableName: process.env.DATABASE_MIGRATIONS_TABLE_NAME,
});
