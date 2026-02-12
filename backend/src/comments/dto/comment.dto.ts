import { IsString, IsOptional, IsEnum, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCommentDto {
  @ApiProperty()
  @IsString()
  roomId: string;

  @ApiProperty()
  @IsString()
  content: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  documentId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  startPos?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  endPos?: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  canvasId?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  objectId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  x?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  y?: number;
}

export class UpdateCommentDto {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  content?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  resolved?: boolean;
}

export class AddReactionDto {
  @ApiProperty()
  @IsString()
  commentId: string;

  @ApiProperty()
  @IsString()
  emoji: string;
}
