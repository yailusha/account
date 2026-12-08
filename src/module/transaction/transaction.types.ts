export enum TransactionType {
    WITHDRAWL = 'WITHDRAWL',
    DEPOSIT = 'DEPOSIT',
    TRANSFER = 'TRANSFER',
}

export type FindTransactionParams = {
    userIds?: string[];
    ids?: string[];
    amounts?: string[];
    type?: TransactionType;
    take?: number;
    skip?: number;
};