import { Injectable, NotFoundException } from '@nestjs/common'
import { AgendaRepository } from '../repositories/agenda.repository'
import { CreateAgendaDto } from '../dto/create-agenda.dto'
import { UpdateAgendaDto } from '../dto/update-agenda.dto'
import { AgendaItem } from '../entities/agenda-item.entity'
import { randomUUID } from 'crypto'

@Injectable()
export class AgendaService {
  constructor(private readonly repo: AgendaRepository) {}

  async create(dto: CreateAgendaDto): Promise<AgendaItem> {
    const id = randomUUID()
    const now = new Date().toISOString()
    const item: AgendaItem = {
      pk: `agenda#${id}`,
      sk: 'v#current',
      id,
      title: dto.title,
      description: dto.description,
      status: dto.status,
      scheduledAt: dto.scheduledAt,
      createdAt: now,
      updatedAt: now,
      ttl: dto.ttl
    }
    const saved = await this.repo.put(item)
    return saved
  }

  async update(id: string, dto: UpdateAgendaDto): Promise<AgendaItem> {
    const existing = await this.repo.get(id)
    if (!existing) throw new NotFoundException('Agenda não encontrada')
    const updated = await this.repo.update(id, dto)
    return updated
  }

  async findById(id: string): Promise<AgendaItem> {
    const item = await this.repo.get(id)
    if (!item) throw new NotFoundException('Agenda não encontrada')
    return item
  }

  async list(status?: string) {
    return this.repo.listByStatus(status)
  }

  async delete(id: string) {
    const existing = await this.repo.get(id)
    if (!existing) throw new NotFoundException('Agenda não encontrada')
    await this.repo.delete(id)
    return { deleted: true }
  }
}
