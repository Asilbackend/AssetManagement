import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../common/enums';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.gurad';
import { Roles } from '../auth/decorators/roles.decorator';
import { CreateVulnerabilityDto } from './dto/create-vulnerability.dto';
import { UpdateVulnerabilityDto } from './dto/update-vulnerability.dto';
import { FilterVulnDto } from './dto/filter-vulno.dto';
import { VulnerabilitiesService } from './vulnerabilities.service';

@ApiTags('Vulnerabilities')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('vulnerabilities')
export class VulnerabilitiesController {
  constructor(private readonly service: VulnerabilitiesService) {}

  @Get()
  @ApiOperation({ summary: 'List vulnerabilities with filters' })
  findAll(@Query() filter: FilterVulnDto) {
    return this.service.findAll(filter);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Vulnerability stats by severity' })
  getStats() {
    return this.service.getStats();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.findOne(id);
  }

  @Post()
  @Roles(UserRole.ADMIN, UserRole.ANALYST)
  create(@Body() dto: CreateVulnerabilityDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.ANALYST)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateVulnerabilityDto,
  ) {
    return this.service.update(id, dto);
  }
}
