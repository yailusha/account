import { KafkaOptions, Transport } from '@nestjs/microservices';

export const kafkaOptionsFactory = (): KafkaOptions => {
    const brokers = process.env.KAFKA_CLIENT_BROKERS!
        .split(',')
        .map((broker) => broker.trim());

    return {
        transport: Transport.KAFKA,
        options: {
            client: {
                clientId: process.env.KAFKA_CLIENT_ID!,
                brokers,
            },
            consumer: {
                groupId: process.env.KAFKA_CONSUMER_GROUP_ID!,
            },
            subscribe: {
                fromBeginning: true,
            },
        },
    };
};