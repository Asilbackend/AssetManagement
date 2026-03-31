import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.gurad';
import { UserRole } from '../common/enums';
import { AssetsService } from './assets.service';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';
import { FilterAssetDto } from './dto/filter-asset.dto';

@ApiTags('Assets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('assets')
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.ANALYST)
  @ApiOperation({ summary: 'Create asset' })
  async create(@Body() createAssetDto: CreateAssetDto) {
    return this.assetsService.create(createAssetDto);
  }

  @Post('recalculate')
  @Roles(UserRole.ADMIN, UserRole.ANALYST)
  @ApiOperation({ summary: 'Recalculate risk for all assets' })
  async recalculateRiskAllAsset() {
    return this.assetsService.recalculateRiskAllAssets();
  }

  @Get('overview')
  @Roles(UserRole.ADMIN, UserRole.ANALYST, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get asset overview dashboard data' })
  async getOverview() {
    return this.assetsService.getOverviewStats();
  }

  @Get('inventory')
  @Roles(UserRole.ADMIN, UserRole.ANALYST, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get asset inventory view' })
  async getInventory(@Query() filter: FilterAssetDto) {
    return this.assetsService.getInventory(filter);
  }

  @Get('risk-scoring')
  @Roles(UserRole.ADMIN, UserRole.ANALYST, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get asset risk scoring view' })
  async getRiskScoring(@Query() filter: FilterAssetDto) {
    return this.assetsService.getRiskScoring(filter);
  }

  @Get('security-posture')
  @Roles(UserRole.ADMIN, UserRole.ANALYST, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get asset security posture view' })
  async getSecurityPosture(@Query() filter: FilterAssetDto) {
    return this.assetsService.getSecurityPosture(filter);
  }

  @Get('vulnerabilities')
  @Roles(UserRole.ADMIN, UserRole.ANALYST, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get vulnerability-centric asset view' })
  async getVulnerabilityView(@Query() filter: FilterAssetDto) {
    return this.assetsService.getVulnerabilityView(filter);
  }

  @Get('incidents')
  @Roles(UserRole.ADMIN, UserRole.ANALYST, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get incident correlation view' })
  async getIncidentCorrelation(@Query() filter: FilterAssetDto) {
    return this.assetsService.getIncidentCorrelation(filter);
  }

  @Get('critical')
  @Roles(UserRole.ADMIN, UserRole.ANALYST, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get critical assets' })
  async getCriticalAssets(@Query() filter: FilterAssetDto) {
    return this.assetsService.getCriticalAssets(filter);
  }

  @Get('ownership')
  @Roles(UserRole.ADMIN, UserRole.ANALYST, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get asset ownership matrix' })
  async getOwnershipMatrix(@Query() filter: FilterAssetDto) {
    return this.assetsService.getOwnershipMatrix(filter);
  }

  @Get('compliance')
  @Roles(UserRole.ADMIN, UserRole.ANALYST, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get asset compliance view' })
  async getComplianceView(@Query() filter: FilterAssetDto) {
    return this.assetsService.getComplianceView(filter);
  }

  @Get('lifecycle')
  @Roles(UserRole.ADMIN, UserRole.ANALYST, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get asset lifecycle view' })
  async getLifecycleView(@Query() filter: FilterAssetDto) {
    return this.assetsService.getLifecycleView(filter);
  }

  @Get('reports')
  @Roles(UserRole.ADMIN, UserRole.ANALYST, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get asset reports data' })
  async getReports(@Query() filter: FilterAssetDto) {
    return this.assetsService.getReports(filter);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.ANALYST, UserRole.VIEWER)
  @ApiOperation({ summary: 'List assets' })
  async findAll(@Query() filter: FilterAssetDto) {
    return this.assetsService.findAll(filter);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.ANALYST, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get asset by id' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.assetsService.findOne(id);
  }

  @Put(':id')
  @Roles(UserRole.ADMIN, UserRole.ANALYST)
  @ApiOperation({ summary: 'Update asset' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateAssetDto: UpdateAssetDto,
  ) {
    return this.assetsService.update(id, updateAssetDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete asset' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.assetsService.remove(id);
  }
}
