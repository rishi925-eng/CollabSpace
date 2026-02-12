import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { CollaborationGateway } from './collaboration.gateway';
import { DocumentsModule } from '../documents/documents.module';
import { CanvasModule } from '../canvas/canvas.module';

@Module({
  imports: [
    JwtModule.register({}),
    DocumentsModule,
    CanvasModule,
  ],
  providers: [CollaborationGateway],
})
export class CollaborationModule {}
