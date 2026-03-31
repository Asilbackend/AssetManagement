import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SecurityAgentsService } from './security-agents.service';
import { SecurityAgentsController } from './security-agents.controller';
import { SecurityAgent } from './entities/security-agent.entity';
import { Asset } from '../assets/entities/asset.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SecurityAgent, Asset])],
  controllers: [SecurityAgentsController],
  providers: [SecurityAgentsService],
  exports: [SecurityAgentsService],
})
export class SecurityAgentsModule {}
