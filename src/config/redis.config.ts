import { kill } from 'process';
import * as dotenv from 'dotenv';
import { RedisModuleOptions } from './redis/redis.interface';

const ENV_FILE = process.env.NODE_ENV === 'auth'
    ? '.env.auth'
    : '.env';

dotenv.config({ path: ENV_FILE, override: true });

export const redisOptionsModuleFactory = (): RedisModuleOptions => {
    const options: RedisModuleOptions = {
        config: {
            host: process.env.REDIS_HOST,
            port: +process.env.REDIS_PORT!,
            password: process.env.REDIS_PASSWORD,
            retryStrategy: () => {
                kill(process.pid, 'SITGERM');
            }
        }
    };

    return options;
};
