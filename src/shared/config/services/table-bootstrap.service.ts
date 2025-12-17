import { Injectable, OnModuleInit } from '@nestjs/common'
import { AwsConfigService } from './aws-config.service'
import { DynamoService } from './dynamo.service'
import { CreateTableCommand, UpdateTimeToLiveCommand, DescribeTableCommand } from '@aws-sdk/client-dynamodb'

@Injectable()
export class TableBootstrapService implements OnModuleInit {
  constructor(private readonly cfg: AwsConfigService, private readonly dynamo: DynamoService) {}

  async onModuleInit() {
    if (process.env.DISABLE_TABLE_BOOTSTRAP === 'true') return
    const table = this.cfg.table
    try {
      await this.dynamo.rawClient.send(new DescribeTableCommand({ TableName: table }))
      return
    } catch {}
    try {
      await this.dynamo.rawClient.send(new CreateTableCommand({
        TableName: table,
        BillingMode: 'PAY_PER_REQUEST',
        AttributeDefinitions: [
          { AttributeName: 'pk', AttributeType: 'S' },
          { AttributeName: 'sk', AttributeType: 'S' },
          { AttributeName: 'status', AttributeType: 'S' },
          { AttributeName: 'createdAt', AttributeType: 'S' }
        ],
        KeySchema: [
          { AttributeName: 'pk', KeyType: 'HASH' },
          { AttributeName: 'sk', KeyType: 'RANGE' }
        ],
        GlobalSecondaryIndexes: [
          {
            IndexName: 'gsi1',
            KeySchema: [
              { AttributeName: 'status', KeyType: 'HASH' },
              { AttributeName: 'createdAt', KeyType: 'RANGE' }
            ],
            Projection: { ProjectionType: 'ALL' }
          }
        ],
        StreamSpecification: { StreamEnabled: true, StreamViewType: 'NEW_AND_OLD_IMAGES' }
      }))
    } catch {}
    let attempts = 0
    while (attempts < 20) {
      const desc = await this.dynamo.rawClient.send(new DescribeTableCommand({ TableName: table }))
      if (desc.Table && desc.Table.TableStatus === 'ACTIVE') break
      await new Promise(r => setTimeout(r, 1000))
      attempts++
    }
    try {
      await this.dynamo.rawClient.send(new UpdateTimeToLiveCommand({ TableName: table, TimeToLiveSpecification: { AttributeName: 'ttl', Enabled: true } }))
    } catch {}
  }
}
