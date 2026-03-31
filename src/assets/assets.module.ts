import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssetsService } from './assets.service';
import { AssetsController } from './assets.controller';
import { RiskScoreCalculator } from './risk-score-calculator.service';
import { RiskListener } from './risk.listener';
import { Asset } from './entities/asset.entity';
import { AssetOwnership } from './entities/asset-ownership.entity';
import { AssetCompliance } from './entities/asset-compliance.entity';
import { AssetLifecycle } from './entities/asset-lifecycle.entity';
import { Vulnerability } from '../vulnerabilities/entities/vulnerability.entity';
import { Incident } from '../incidents/entities/incident.entity';
import { SecurityAgent } from '../security-agents/entities/security-agent.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Asset,
      AssetOwnership,
      AssetCompliance,
      AssetLifecycle,
      Vulnerability,
      Incident,
      SecurityAgent,
    ]),
  ],
  controllers: [AssetsController],
  providers: [AssetsService, RiskScoreCalculator, RiskListener],
  exports: [AssetsService],
})
export class AssetsModule {}
