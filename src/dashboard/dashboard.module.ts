import { Module } from '@nestjs/common';
import { AssetsModule } from '../assets/assets.module';
import { VulnerabilitiesModule } from '../vulnerabilities/vulnerabilities.module';
import { IncidentsModule } from '../incidents/incidents.module';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';

@Module({
  imports: [AssetsModule, VulnerabilitiesModule, IncidentsModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
