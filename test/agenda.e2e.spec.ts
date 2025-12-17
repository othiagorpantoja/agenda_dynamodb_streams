import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import * as request from 'supertest'
import { AppModule } from '../src/modules/app.module'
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

describe('Agenda E2E', () => {
  let app: INestApplication
  beforeAll(async () => {
    process.env.DISABLE_TABLE_BOOTSTRAP = 'true'
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(AgendaRepository)
      .useValue(new RepoStub() as any)
      .compile()
    app = moduleRef.createNestApplication()
    await app.init()
  })
  afterAll(async () => { await app.close() })

  it('POST/GET/PATCH/DELETE', async () => {
    const create = await request(app.getHttpServer()).post('/agenda').send({ title: 'X', status: 'scheduled', scheduledAt: new Date().toISOString() }).expect(201)
    const id = create.body.id
    await request(app.getHttpServer()).get(`/agenda/${id}`).expect(200)
    await request(app.getHttpServer()).patch(`/agenda/${id}`).send({ title: 'Y' }).expect(200)
    await request(app.getHttpServer()).delete(`/agenda/${id}`).expect(200)
  })
})
