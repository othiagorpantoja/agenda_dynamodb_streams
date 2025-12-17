import { Module } from '@nestjs/common'
import { AgendaController } from './controllers/agenda.controller'
import { AgendaService } from './services/agenda.service'
import { AgendaRepository } from './repositories/agenda.repository'
import { InMemoryAgendaRepository } from './repositories/in-memory.repository'
import { AwsConfigService } from '../../shared/config/services/aws-config.service'
import { DynamoService } from '../../shared/config/services/dynamo.service'
import { ConfigModule } from '../../shared/config/config.module'

@Module({
  imports: [ConfigModule],
  controllers: [AgendaController],
  providers: [
    AgendaService,
    {
      provide: AgendaRepository,
      useFactory: (dynamo: DynamoService, cfg: AwsConfigService) => {
        const useInMemory = process.env.USE_IN_MEMORY === 'true'
        if (useInMemory) return new InMemoryAgendaRepository() as any
        return new AgendaRepository(dynamo, cfg)
      },
      inject: [DynamoService, AwsConfigService]
    }
  ]
})
export class AgendaModule {}
