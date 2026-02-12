import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { WorkspacesModule } from './workspaces/workspaces.module';
import { RoomsModule } from './rooms/rooms.module';
import { DocumentsModule } from './documents/documents.module';
import { CanvasModule } from './canvas/canvas.module';
import { CollaborationModule } from './collaboration/collaboration.module';
import { CommentsModule } from './comments/comments.module';
import { SessionReplayModule } from './session-replay/session-replay.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    BullModule.forRoot({
      redis: {
        host: process.env.REDIS_URL?.replace('redis://', '') || 'localhost',
        port: 6379,
      },
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    WorkspacesModule,
    RoomsModule,
    DocumentsModule,
    CanvasModule,
    CollaborationModule,
    CommentsModule,
    SessionReplayModule,
  ],
})
export class AppModule {}
