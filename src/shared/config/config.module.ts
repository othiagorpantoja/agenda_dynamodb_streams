import { Module } from '@nestjs/common'
import { AwsConfigService } from './services/aws-config.service'
import { DynamoService } from './services/dynamo.service'
import { TableBootstrapService } from './services/table-bootstrap.service'

@Module({
  providers: [AwsConfigService, DynamoService, TableBootstrapService],
  exports: [AwsConfigService, DynamoService]
})
export class ConfigModule {}
