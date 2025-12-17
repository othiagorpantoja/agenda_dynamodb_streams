import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common'
import { AgendaService } from '../services/agenda.service'
import { CreateAgendaDto } from '../dto/create-agenda.dto'
import { UpdateAgendaDto } from '../dto/update-agenda.dto'
import { ApiTags } from '@nestjs/swagger'

@ApiTags('agenda')
@Controller('agenda')
export class AgendaController {
  constructor(private readonly service: AgendaService) {}

  @Post()
  create(@Body() dto: CreateAgendaDto) {
    return this.service.create(dto)
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateAgendaDto) {
    return this.service.update(id, dto)
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.service.findById(id)
  }

  @Get()
  list(@Query('status') status?: string) {
    return this.service.list(status)
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.service.delete(id)
  }
}
