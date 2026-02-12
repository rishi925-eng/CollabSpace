import { Module } from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { DocumentsController } from './documents.controller';
import { OtEngineService } from './services/ot-engine.service';

@Module({
  providers: [DocumentsService, OtEngineService],
  controllers: [DocumentsController],
  exports: [DocumentsService, OtEngineService],
})
export class DocumentsModule {}
