import { Inject, Injectable } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { KAFKA_CLIENT } from './kafka.constant';
import { KafkaEvent } from './kafka.interface';

@Injectable()
export class KafkaService {
    constructor(
        @Inject(KAFKA_CLIENT)
        private readonly kafkaClient: ClientKafka,
    ) { }

    subscribeToResponseOf(pattern: string): void {
        this.kafkaClient.subscribeToResponseOf(pattern);
    }

    async connect(): Promise<void> {
        await this.kafkaClient.connect();
    }

    async send<Data, Result>(event: KafkaEvent<Data>): Promise<Result> {
        const response = this.kafkaClient.send(event.eventName, event.data);
        return firstValueFrom(response);
    }

    async produce(event: KafkaEvent<unknown>): Promise<void> {
        const response = this.kafkaClient.emit(event.eventName, event.data);
        await lastValueFrom(response);
    }
}