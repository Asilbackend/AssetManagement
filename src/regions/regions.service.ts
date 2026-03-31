import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Region } from './entities/region.entity';
import { CreateRegionDto } from './dto/create-region.dto';
import { CreateDistrictDto } from './dto/create-district.dto';
import { District } from './entities/district.entity';

@Injectable()
export class RegionsService {
  constructor(
    @InjectRepository(Region) private regionRepo: Repository<Region>,
    @InjectRepository(District) private districtRepo: Repository<District>,
  ) {}

  findAllRegions() {
    return this.regionRepo.find({
      relations: ['districts'],
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string) {
    const region = await this.regionRepo.findOne({
      where: { id },
      relations: ['districts'],
    });
    if (!region) throw new NotFoundException(`Region ${id} not found`);
    return region;
  }

  createRegion(dto: CreateRegionDto) {
    return this.regionRepo.save(this.regionRepo.create(dto));
  }

  createDistrict(dto: CreateDistrictDto) {
    return this.districtRepo.save(this.districtRepo.create(dto));
  }

  getDistricts(regionId: string) {
    return this.districtRepo.find({
      where: { regionId },
      order: { name: 'ASC' },
    });
  }
}
