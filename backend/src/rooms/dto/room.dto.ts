import { IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRoomDto {
  @ApiProperty()
  @IsString()
  workspaceId: string;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ enum: ['SPLIT', 'FOCUS_EDITOR', 'FOCUS_CANVAS', 'FULLSCREEN_EDITOR', 'FULLSCREEN_CANVAS'], required: false })
  @IsEnum(['SPLIT', 'FOCUS_EDITOR', 'FOCUS_CANVAS', 'FULLSCREEN_EDITOR', 'FULLSCREEN_CANVAS'])
  @IsOptional()
  viewMode?: string;
}

export class UpdateRoomDto {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ enum: ['SPLIT', 'FOCUS_EDITOR', 'FOCUS_CANVAS', 'FULLSCREEN_EDITOR', 'FULLSCREEN_CANVAS'], required: false })
  @IsEnum(['SPLIT', 'FOCUS_EDITOR', 'FOCUS_CANVAS', 'FULLSCREEN_EDITOR', 'FULLSCREEN_CANVAS'])
  @IsOptional()
  viewMode?: string;
}
