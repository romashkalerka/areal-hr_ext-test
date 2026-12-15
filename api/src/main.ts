import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
async function bootstrap() { const app = await NestFactory.create(AppModule); app.enableCors({ origin: process.env.APP_ORIGIN || true }); app.setGlobalPrefix('api'); await app.listen(Number(process.env.API_PORT || 3000), '0.0.0.0'); }
bootstrap();
