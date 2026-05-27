import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AdminApiModule } from './admin-api.module';
import { exceptionFactory } from 'y/lib/common/utils/exception-factory.util';

async function bootstrap() {
  const app = await NestFactory.create(AdminApiModule);

  const configService = app.get(ConfigService);

  app.enableCors();

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('SRS Candle Admin API')
    .setDescription('The admin API for SRS Candle E-commerce platform')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = configService.get<number>('ADMIN_PORT') || 8001;
  await app.listen(port);
  console.log(`Admin API is running on: http://localhost:${port}`);
}
void bootstrap();
