import { Injectable } from '@nestjs/common'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb'
import { AwsConfigService } from './aws-config.service'

@Injectable()
export class DynamoService {
  private readonly client: DynamoDBClient
  private readonly doc: DynamoDBDocumentClient

  constructor(cfg: AwsConfigService) {
    this.client = new DynamoDBClient({ region: cfg.region, endpoint: cfg.dynamoEndpoint })
    this.doc = DynamoDBDocumentClient.from(this.client, {
      marshallOptions: { removeUndefinedValues: true },
      unmarshallOptions: { wrapNumbers: false }
    })
  }

  get document() {
    return this.doc
  }

  get rawClient() {
    return this.client
  }
}
