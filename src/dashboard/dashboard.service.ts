import { Injectable } from '@nestjs/common';

import { AssetsService } from '../assets/assets.service';
import { VulnerabilitiesService } from '../vulnerabilities/vulnerabilities.service';
import { IncidentsService } from '../incidents/incidents.service';

@Injectable()
export class DashboardService {
  constructor(
    private assetsService: AssetsService,
    private vulnService: VulnerabilitiesService,
    private incidentService: IncidentsService,
  ) {}

  async getOverview() {
    const [assets, vulnStats, incidentStats, byRegion] = await Promise.all([
      this.assetsService.getOverviewStats(),
      this.vulnService.getStats(),
      this.incidentService.getStats(),
      this.assetsService.getStatsByRegion(),
    ]);

    return {
      assets,
      vulnerabilities: vulnStats,
      incidents: incidentStats,
      byRegion,
    };
  }

  async getOneAsset(assetId: string) {
    const asset = await this.assetsService.findOneWithRegion(assetId);
    const assetWithPosture = this.assetsService.attachSecurityPosture(asset);
    return {
      ...assetWithPosture,
      riskFactors: await this.assetsService.getRiskFactors(assetId),
    };
  }
}
