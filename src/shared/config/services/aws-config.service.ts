import { Injectable } from '@nestjs/common'

@Injectable()
export class AwsConfigService {
  get region(): string {
    return process.env.AWS_REGION || 'us-east-1'
  }
  get table(): string {
    return process.env.DYNAMODB_TABLE || 'agenda'
  }
  get dynamoEndpoint(): string | undefined {
    return process.env.AWS_DYNAMODB_ENDPOINT
  }
  get eventBusName(): string {
    return process.env.EVENT_BUS_NAME || 'agenda-bus'
  }
}
