import { IsString, IsNumber, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ApplyOperationDto {
  @ApiProperty({ enum: ['INSERT', 'DELETE', 'RETAIN'] })
  @IsEnum(['INSERT', 'DELETE', 'RETAIN'])
  type: 'INSERT' | 'DELETE' | 'RETAIN';

  @ApiProperty()
  @IsNumber()
  position: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  content?: string;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  length?: number;
}
