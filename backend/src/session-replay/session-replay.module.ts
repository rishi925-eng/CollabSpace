import { Module } from '@nestjs/common';
import { SessionReplayService } from './session-replay.service';
import { SessionReplayController } from './session-replay.controller';

@Module({
  providers: [SessionReplayService],
  controllers: [SessionReplayController],
  exports: [SessionReplayService],
})
export class SessionReplayModule {}
