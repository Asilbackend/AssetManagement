import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.gurad';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../common/enums';
import { CreateRegionDto } from './dto/create-region.dto';
import { CreateDistrictDto } from './dto/create-district.dto';
import { RegionsService } from './regions.service';

@ApiTags('Regions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('regions')
export class RegionsController {
  constructor(private readonly service: RegionsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all regions with districts' })
  findAll() {
    return this.service.findAllRegions();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.findOne(id);
  }

  @Get(':id/districts')
  @ApiOperation({ summary: 'Get districts of a region' })
  getDistricts(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.getDistricts(id);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  createRegion(@Body() dto: CreateRegionDto) {
    return this.service.createRegion(dto);
  }

  @Post('districts')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  createDistrict(@Body() dto: CreateDistrictDto) {
    return this.service.createDistrict(dto);
  }
}
