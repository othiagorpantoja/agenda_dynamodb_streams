import { Injectable } from '@nestjs/common'
import { DynamoDBDocumentClient, PutCommand, QueryCommand, UpdateCommand, DeleteCommand, ScanCommand } from '@aws-sdk/lib-dynamodb'
import { AwsConfigService } from '../../../shared/config/services/aws-config.service'
import { DynamoService } from '../../../shared/config/services/dynamo.service'
import { AgendaItem } from '../entities/agenda-item.entity'

@Injectable()
export class AgendaRepository {
  private readonly doc: DynamoDBDocumentClient
  private readonly table: string
  private readonly gsiName = 'gsi1'

  constructor(dynamo: DynamoService, cfg: AwsConfigService) {
    this.doc = dynamo.document
    this.table = cfg.table
  }

  async put(item: AgendaItem) {
    await this.doc.send(new PutCommand({ TableName: this.table, Item: item }))
    return item
  }

  async get(id: string) {
    const pk = `agenda#${id}`
    const res = await this.doc.send(new QueryCommand({
      TableName: this.table,
      KeyConditionExpression: 'pk = :pk and begins_with(sk, :skp)',
      ExpressionAttributeValues: { ':pk': pk, ':skp': 'v#' },
      Limit: 1
    }))
    return res.Items && res.Items[0] ? (res.Items[0] as AgendaItem) : undefined
  }

  async update(id: string, values: Partial<AgendaItem>) {
    const now = new Date().toISOString()
    const names: Record<string, string> = { '#updatedAt': 'updatedAt' }
    const vals: Record<string, any> = { ':updatedAt': now }
    const sets: string[] = ['#updatedAt = :updatedAt']
    if (values.title !== undefined) { names['#title'] = 'title'; vals[':title'] = values.title; sets.push('#title = :title') }
    if (values.description !== undefined) { names['#desc'] = 'description'; vals[':desc'] = values.description; sets.push('#desc = :desc') }
    if (values.status !== undefined) { names['#status'] = 'status'; vals[':status'] = values.status; sets.push('#status = :status') }
    if (values.scheduledAt !== undefined) { names['#scheduledAt'] = 'scheduledAt'; vals[':scheduledAt'] = values.scheduledAt; sets.push('#scheduledAt = :scheduledAt') }
    if (values.ttl !== undefined) { names['#ttl'] = 'ttl'; vals[':ttl'] = values.ttl; sets.push('#ttl = :ttl') }
    const res = await this.doc.send(new UpdateCommand({
      TableName: this.table,
      Key: { pk: `agenda#${id}`, sk: 'v#current' },
      UpdateExpression: `SET ${sets.join(', ')}`,
      ExpressionAttributeNames: names,
      ExpressionAttributeValues: vals,
      ReturnValues: 'ALL_NEW'
    }))
    return res.Attributes as AgendaItem
  }

  async delete(id: string) {
    await this.doc.send(new DeleteCommand({ TableName: this.table, Key: { pk: `agenda#${id}`, sk: 'v#current' } }))
  }

  async listByStatus(status?: string) {
    if (!status) {
      const res = await this.doc.send(new ScanCommand({ TableName: this.table }))
      return (res.Items || []) as AgendaItem[]
    }
    const res = await this.doc.send(new QueryCommand({
      TableName: this.table,
      IndexName: this.gsiName,
      KeyConditionExpression: '#status = :status',
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: { ':status': status }
    }))
    return (res.Items || []) as AgendaItem[]
  }
}
