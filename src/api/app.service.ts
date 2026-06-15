import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';

import { AllExceptionFilter } from 'src/infrastructure/exception/AllException.filter';
import { config } from '../config/index';

const { PORT } = config;

export class Aplication {
  static async main(): Promise<void> {
    const app = await NestFactory.create(AppModule);

    app.useGlobalFilters(new AllExceptionFilter());
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    const api: string = 'api/v1';

    app.setGlobalPrefix(api);

    //SWAGGER

    const swaggerConfig = new DocumentBuilder()
      .setTitle('Azizbek')
      .setDescription('The "Base structure"  API description')
      .setVersion('1.0')
      .addTag('Azizbek')
      .addBearerAuth({
        type: 'http',
        scheme: 'Bearer',
        in: 'Header',
      })
      .build();
    const documentFactory = () =>
      SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup(api, app, documentFactory);

    await app.listen(PORT, () => console.log('server runnig onn port', PORT));
  }
}
