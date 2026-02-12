import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { DocumentsService } from './documents.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { ApplyOperationDto } from './dto/operation.dto';

@ApiTags('documents')
@Controller('documents')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DocumentsController {
  constructor(private documentsService: DocumentsService) {}

  @Get('room/:roomId')
  async getDocument(@Param('roomId') roomId: string) {
    return this.documentsService.getDocument(roomId);
  }

  @Post('room/:roomId/operations')
  async applyOperation(
    @Param('roomId') roomId: string,
    @CurrentUser() user: any,
    @Body() dto: ApplyOperationDto,
  ) {
    return this.documentsService.applyOperation(roomId, user.userId, dto);
  }

  @Get('room/:roomId/operations')
  async getOperations(
    @Param('roomId') roomId: string,
    @Query('fromVersion') fromVersion: string,
  ) {
    return this.documentsService.getOperations(roomId, parseInt(fromVersion) || 0);
  }
}
