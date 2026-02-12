import { IsString, IsNumber, IsOptional, IsObject, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCanvasObjectDto {
  @ApiProperty({ enum: ['RECTANGLE', 'CIRCLE', 'TEXT', 'PATH', 'IMAGE', 'LINE', 'ARROW'] })
  @IsEnum(['RECTANGLE', 'CIRCLE', 'TEXT', 'PATH', 'IMAGE', 'LINE', 'ARROW'])
  type: string;

  @ApiProperty()
  @IsNumber()
  x: number;

  @ApiProperty()
  @IsNumber()
  y: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  width?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  height?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  rotation?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  scaleX?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  scaleY?: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  fill?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  stroke?: string;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  strokeWidth?: number;

  @ApiProperty({ required: false })
  @IsObject()
  @IsOptional()
  data?: any;
}

export class UpdateCanvasObjectDto {
  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  x?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  y?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  width?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  height?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  rotation?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  scaleX?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  scaleY?: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  fill?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  stroke?: string;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  strokeWidth?: number;

  @ApiProperty({ required: false })
  @IsObject()
  @IsOptional()
  data?: any;
}
