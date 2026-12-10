export enum TransactionType {
    WITHDRAWL = 'WITHDRAWL',
    DEPOSIT = 'DEPOSIT',
    TRANSFER = 'TRANSFER',
}

export type FindTransactionParams = {
    userIds?: string[] | string;
    ids?: string[] | string;
    amounts?: string[] | string;
    type?: TransactionType;
    take?: number;
    skip?: number;
    status?: TransactionStatus;
};

export enum TransactionStatus {
    INPROGRESS = 'IN_PROGRESS',
    COMPLETED = 'COMPLETED',
    FAILED = 'FAILED',
}

export enum BalanceChangedStatus {
    COMPLETED = 'COMPLETED',
    FAILED = 'FAILED',
}

export type EventTransactionSavedData = {
    userId: string;
    amount: string;
    transactionId: string;
    transactionType: TransactionType;
};

export type EventBalanceChangedData = {
    transactionId: string;
    status: BalanceChangedStatus;
};

export enum EventNameEnum {
    TransactionSaved = 'TransactionSaved',
    BalanceChanged = 'BalanceChanged',
}