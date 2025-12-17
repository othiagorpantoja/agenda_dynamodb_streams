import { AgendaService } from '../src/modules/agenda/services/agenda.service'
import { AgendaRepository } from '../src/modules/agenda/repositories/agenda.repository'

class RepoStub extends AgendaRepository {
  items = new Map<string, any>()
  constructor() { // @ts-ignore
    super({ document: {} } as any, { table: 't' } as any)
  }
  async put(item: any) { this.items.set(item.id, item); return item }
  async get(id: string) { return this.items.get(id) }
  async update(id: string, values: any) { const it = this.items.get(id); const updated = { ...it, ...values }; this.items.set(id, updated); return updated }
  async delete(id: string) { this.items.delete(id) }
  async listByStatus(status?: string) { return Array.from(this.items.values()).filter(i => !status || i.status === status) }
}

describe('AgendaService', () => {
  it('cria, atualiza e deleta', async () => {
    const service = new AgendaService(new RepoStub() as any)
    const created = await service.create({ title: 'A', status: 'scheduled', scheduledAt: new Date().toISOString() })
    const found = await service.findById(created.id)
    expect(found.title).toBe('A')
    const updated = await service.update(created.id, { title: 'B' })
    expect(updated.title).toBe('B')
    const list = await service.list()
    expect(list.length).toBe(1)
    await service.delete(created.id)
    await expect(service.findById(created.id)).rejects.toThrow()
  })
})
