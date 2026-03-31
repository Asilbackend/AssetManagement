import { NestFactory, Reflector } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ClassSerializerInterceptor } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS
  /* app.enableCors({
       origin: process.env.CORS_ORIGIN || '*',
       methods: ['GET', 'POST', 'PATCH', 'DELETE'],
     });*/
  app.enableCors();

  // Global class serializer (hides @Exclude fields like passwordHash)
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  // API prefix
  app.setGlobalPrefix('api/v1');

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('SOC Asset Management API')
    .setDescription('Ministry of Internal Affairs — Security Operations Center')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true, // token refresh qilganda saqlanib turadi (qulay)
    },
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`\n🚀 SOC API running on: http://localhost:${port}/api/v1`);
  console.log(`📖 Swagger docs:       http://localhost:${port}/api/docs\n`);
}

bootstrap();
