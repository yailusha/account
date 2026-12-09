import { NestFactory } from '@nestjs/core';
import { AppModule } from './module/app.module.js';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { MicroserviceOptions } from '@nestjs/microservices';
import { kafkaOptionsFactory } from './config/kafka/kafka.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const serviceName = config.get<string>('SERVICE_NAME');

  if (serviceName === 'account' || serviceName === 'transaction') {
    app.connectMicroservice<MicroserviceOptions>(kafkaOptionsFactory());
    await app.startAllMicroservices();
  }

  app.setGlobalPrefix(config.get('HTTP_PREFIX')!);

  const configSwagger = new DocumentBuilder()
    .setTitle(`${config.get('SERVICE_NAME')} microservice`)
    .setDescription('API Documentation')
    .addServer(
        `http://${config.get('HTTP_HOST')}:${config.get('HTTP_PORT')}`,
    )
    .build();

  const document = SwaggerModule.createDocument(app, configSwagger);
  SwaggerModule.setup(`${config.get('HTTP_PREFIX')}/docs`, app, document);

  await app.listen(config.get('HTTP_PORT')!);
}
bootstrap();
