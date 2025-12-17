import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsISO8601, IsInt, IsOptional, IsString, Min } from 'class-validator'

export class UpdateAgendaDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  title?: string

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string

  @ApiPropertyOptional({ enum: ['scheduled', 'done', 'canceled'] })
  @IsOptional()
  @IsString()
  status?: 'scheduled' | 'done' | 'canceled'

  @ApiPropertyOptional()
  @IsOptional()
  @IsISO8601()
  scheduledAt?: string

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  ttl?: number
}
