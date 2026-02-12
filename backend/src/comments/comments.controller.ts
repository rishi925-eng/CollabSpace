import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateCommentDto, UpdateCommentDto, AddReactionDto } from './dto/comment.dto';

@ApiTags('comments')
@Controller('comments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CommentsController {
  constructor(private commentsService: CommentsService) {}

  @Post()
  async create(@CurrentUser() user: any, @Body() dto: CreateCommentDto) {
    return this.commentsService.create(user.userId, dto);
  }

  @Get()
  async findByRoom(@Query('roomId') roomId: string) {
    return this.commentsService.findByRoom(roomId);
  }

  @Post(':id/replies')
  async addReply(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body('content') content: string,
  ) {
    return this.commentsService.addReply(user.userId, id, content);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() dto: UpdateCommentDto,
  ) {
    return this.commentsService.update(id, user.userId, dto);
  }

  @Delete(':id')
  async delete(@Param('id') id: string, @CurrentUser() user: any) {
    await this.commentsService.delete(id, user.userId);
    return { message: 'Comment deleted' };
  }

  @Post('reactions')
  async addReaction(@CurrentUser() user: any, @Body() dto: AddReactionDto) {
    return this.commentsService.addReaction(user.userId, dto);
  }

  @Patch(':id/resolve')
  async resolve(@Param('id') id: string, @CurrentUser() user: any) {
    return this.commentsService.resolve(id, user.userId);
  }
}
