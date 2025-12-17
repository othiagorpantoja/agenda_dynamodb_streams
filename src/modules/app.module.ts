import { Module } from '@nestjs/common'
import { AgendaModule } from './agenda/agenda.module'
import { ConfigModule } from '../shared/config/config.module'

@Module({
  imports: [ConfigModule, AgendaModule]
})
export class AppModule {}
