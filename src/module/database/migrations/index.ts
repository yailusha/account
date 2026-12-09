import { AddUserEntity1791214307552 } from './1791214307552-AddUserEntity';
import { InitTransaction1796744803344 } from './1796744803344-initTransaction';
import { AddBalanceAndIsDeleted1796802732369 } from './1796802732369-AddBalanceAndIsDeleted'; 
import { AddTransactionStatus1796818290970 } from './1796818290970-AddTransactionStatus';

export const accountMigrations = [
    AddUserEntity1791214307552,
    AddBalanceAndIsDeleted1796802732369
]
export const transactionMigrations = [
    InitTransaction1796744803344,
    AddTransactionStatus1796818290970
]

export default [...accountMigrations, ...transactionMigrations];
