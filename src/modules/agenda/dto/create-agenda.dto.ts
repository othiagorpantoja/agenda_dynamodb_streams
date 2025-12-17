import { ApiProperty } from '@nestjs/swagger'
import { IsISO8601, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator'

export class CreateAgendaDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title!: string

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string

  @ApiProperty({ enum: ['scheduled', 'done', 'canceled'] })
  @IsString()
  status!: 'scheduled' | 'done' | 'canceled'

  @ApiProperty()
  @IsISO8601()
  scheduledAt!: string

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  ttl?: number
}
