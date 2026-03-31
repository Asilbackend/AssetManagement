// risk.listener.ts
import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { RISK_RECALCULATE_EVENT } from '../common/events';
import { AssetsService } from './assets.service';

@Injectable()
export class RiskListener {
  constructor(private readonly assetService: AssetsService) {}

  @OnEvent(RISK_RECALCULATE_EVENT, { async: true })
  async handleRiskRecalculate(payload: { assetId: string }) {
    console.log('🔥 Risk recalculation triggered for:', payload.assetId);
    await this.assetService.recalculateRisk(payload.assetId);
  }
}
