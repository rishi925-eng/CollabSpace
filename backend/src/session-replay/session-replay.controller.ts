import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { SessionReplayService } from './session-replay.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('session-replay')
@Controller('session-replay')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SessionReplayController {
  constructor(private sessionReplayService: SessionReplayService) {}

  @Post('record')
  async recordEvent(
    @CurrentUser() user: any,
    @Body() data: { roomId: string; eventType: string; data: any },
  ) {
    return this.sessionReplayService.recordEvent(
      data.roomId,
      user.userId,
      data.eventType,
      data.data,
    );
  }

  @Get('events')
  async getEvents(
    @Query('roomId') roomId: string,
    @Query('startTime') startTime?: string,
    @Query('endTime') endTime?: string,
  ) {
    return this.sessionReplayService.getEvents(
      roomId,
      startTime ? parseInt(startTime) : undefined,
      endTime ? parseInt(endTime) : undefined,
    );
  }

  @Get('summary')
  async getSessionSummary(
    @Query('roomId') roomId: string,
    @Query('startTime') startTime: string,
    @Query('endTime') endTime: string,
  ) {
    return this.sessionReplayService.getSessionSummary(
      roomId,
      parseInt(startTime),
      parseInt(endTime),
    );
  }

  @Get('export')
  async exportSession(
    @Query('roomId') roomId: string,
    @Query('startTime') startTime: string,
    @Query('endTime') endTime: string,
  ) {
    return this.sessionReplayService.exportSession(
      roomId,
      parseInt(startTime),
      parseInt(endTime),
    );
  }
}
