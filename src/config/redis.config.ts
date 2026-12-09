import * as dotenv from 'dotenv';
import { RedisModuleOptions } from './redis/redis.interface';

const ENV_FILE =
    process.env.APP_SERVICE === 'transaction'
        ? '.env.transaction'
        : process.env.APP_SERVICE === 'account'
            ? '.env'
            : '.env.auth';

dotenv.config({ path: ENV_FILE, override: true });

export const redisOptionsModuleFactory = (): RedisModuleOptions => {
    const options: RedisModuleOptions = {
        config: {
            host: process.env.REDIS_HOST,
            port: +process.env.REDIS_PORT!,
            password: process.env.REDIS_PASSWORD,
            retryStrategy: (attempt: number): number =>
                Math.min(attempt * 500, 5000),
        }
    };

    return options;
};
