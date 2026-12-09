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

export enum TransactionStatus {
    INPROGRESS = 'IN_PROGRESS',
    COMPLETED = 'COMPLETED',
    FAILED = 'FAILED',
}