import { Migration } from 'typeorm';
import { AddUserEntity1791214307552 } from './1791214307552-AddUserEntity';
import { InitTransaction1796744803344 } from './1796744803344-initTransaction';

export const accountMigrations = [AddUserEntity1791214307552];
export const transactionMigrations = [InitTransaction1796744803344];    

export default [...accountMigrations, ...transactionMigrations];
