import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    cors: {
      origin: [
        process.env.FRONTEND_URL || 'http://localhost:3000',
        'http://localhost:3001',
      ],
      credentials: true,
    },
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Root route handler (before setting global prefix)
  const expressApp = app.getHttpAdapter().getInstance();
  expressApp.get('/', (req, res) => {
    res.json({
      name: 'CollabSpace API',
      version: '1.0.0',
      status: 'running',
      endpoints: {
        docs: '/api/docs',
        auth: '/api/auth',
        workspaces: '/api/workspaces',
        rooms: '/api/rooms',
        documents: '/api/documents',
        canvas: '/api/canvas',
        comments: '/api/comments',
      },
      message: 'Visit /api/docs for full API documentation',
    });
  });

  // API prefix
  // Note: Using 'api' instead of 'api/v1' for simplicity
  // API docs will be at /api/docs
  app.setGlobalPrefix('api');

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('CollabSpace API')
    .setDescription('Real-Time Collaborative Workspace API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 5000;
  await app.listen(port);
  
  console.log(`🚀 Server running on http://localhost:${port}`);
  console.log(`📚 API docs at http://localhost:${port}/api/docs`);
}

bootstrap();
