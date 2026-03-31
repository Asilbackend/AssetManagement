import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly service: DashboardService) {}

  @Get('overview')
  async getOverview() {
    return await this.service.getOverview();
  }

  @Get('/asset/:assetId')
  async getOneAsset(@Param('assetId', ParseUUIDPipe) assetId: string) {
    return await this.service.getOneAsset(assetId);
  }
}
