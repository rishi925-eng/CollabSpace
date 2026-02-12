import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CanvasService } from './canvas.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateCanvasObjectDto, UpdateCanvasObjectDto } from './dto/canvas-object.dto';

@ApiTags('canvas')
@Controller('canvas')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CanvasController {
  constructor(private canvasService: CanvasService) {}

  @Get('room/:roomId')
  async getCanvas(@Param('roomId') roomId: string) {
    return this.canvasService.getCanvas(roomId);
  }

  @Post('room/:roomId/objects')
  async createObject(
    @Param('roomId') roomId: string,
    @CurrentUser() user: any,
    @Body() dto: CreateCanvasObjectDto,
  ) {
    return this.canvasService.createObject(roomId, user.userId, dto);
  }

  @Patch('objects/:id')
  async updateObject(@Param('id') id: string, @Body() dto: UpdateCanvasObjectDto) {
    return this.canvasService.updateObject(id, dto);
  }

  @Delete('objects/:id')
  async deleteObject(@Param('id') id: string) {
    await this.canvasService.deleteObject(id);
    return { message: 'Object deleted' };
  }
}
