import { Injectable } from '@nestjs/common'
import { AgendaItem } from '../entities/agenda-item.entity'

@Injectable()
export class InMemoryAgendaRepository {
  private readonly items = new Map<string, AgendaItem>()

  async put(item: AgendaItem) {
    this.items.set(item.id, item)
    return item
  }

  async get(id: string) {
    return this.items.get(id)
  }

  async update(id: string, values: Partial<AgendaItem>) {
    const current = this.items.get(id)
    if (!current) return undefined as any
    const updated = { ...current, ...values } as AgendaItem
    this.items.set(id, updated)
    return updated
  }

  async delete(id: string) {
    this.items.delete(id)
  }

  async listByStatus(status?: string) {
    const all = Array.from(this.items.values())
    return status ? all.filter(i => i.status === status) : all
  }
}
