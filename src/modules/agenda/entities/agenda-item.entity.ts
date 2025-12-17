export interface AgendaItem {
  pk: string
  sk: string
  id: string
  title: string
  description?: string
  status: 'scheduled' | 'done' | 'canceled'
  scheduledAt: string
  createdAt: string
  updatedAt: string
  ttl?: number
}
