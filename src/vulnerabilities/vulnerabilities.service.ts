import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Vulnerability } from './entities/vulnerability.entity';
import { VulnStatus } from '../common/enums';
import { CreateVulnerabilityDto } from './dto/create-vulnerability.dto';
import { UpdateVulnerabilityDto } from './dto/update-vulnerability.dto';
import { FilterVulnDto } from './dto/filter-vulno.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { RISK_RECALCULATE_EVENT } from '../common/events';

@Injectable()
export class VulnerabilitiesService {
  constructor(
    @InjectRepository(Vulnerability)
    private vulnRepo: Repository<Vulnerability>,
    private eventEmitter: EventEmitter2,
  ) {}

  async findAll(filter: FilterVulnDto) {
    const { page = 1, limit = 20 } = filter;
    const qb = this.vulnRepo
      .createQueryBuilder('v')
      .leftJoinAndSelect('v.asset', 'asset')
      .orderBy('v.cvssScore', 'DESC');

    if (filter.assetId)
      qb.andWhere('v.assetId = :assetId', { assetId: filter.assetId });
    if (filter.severity)
      qb.andWhere('v.severity = :severity', { severity: filter.severity });
    if (filter.status)
      qb.andWhere('v.status = :status', { status: filter.status });
    if (filter.exploitAvailable !== undefined)
      qb.andWhere('v.exploitAvailable = :exploit', {
        exploit: filter.exploitAvailable,
      });

    const [data, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string) {
    const vuln = await this.vulnRepo.findOne({
      where: { id },
      relations: ['asset'],
    });
    if (!vuln) throw new NotFoundException(`Vulnerability ${id} not found`);
    return vuln;
  }

  async create(dto: CreateVulnerabilityDto) {
    const vuln = this.vulnRepo.create(dto);
    const vulnerabilitySaved = await this.vulnRepo.save(vuln);

    this.eventEmitter.emit(RISK_RECALCULATE_EVENT, {
      assetId: vulnerabilitySaved.assetId,
    });
    return vulnerabilitySaved;
  }

  async update(id: string, dto: UpdateVulnerabilityDto) {
    const vuln = await this.findOne(id);
    const { assetId, ...restDto } = dto;

    Object.assign(vuln, restDto);

    if (Object.prototype.hasOwnProperty.call(dto, 'assetId') && assetId) {
      vuln.assetId = assetId;
      delete (vuln as Partial<Vulnerability>).asset;
    }

    if (dto.status === VulnStatus.PATCHED && !vuln.patchedAt) {
      vuln.patchedAt = new Date();
    }
    const vulnerabilitySaved = await this.vulnRepo.save(vuln);
    this.eventEmitter.emit(RISK_RECALCULATE_EVENT, {
      assetId: vulnerabilitySaved.assetId,
    });
    return vulnerabilitySaved;
  }

  async getStats() {
    return this.vulnRepo
      .createQueryBuilder('v')
      .select('v.severity', 'severity')
      .addSelect('COUNT(*)', 'count')
      .addSelect(`COUNT(CASE WHEN v.status = 'open' THEN 1 END)`, 'open')
      .groupBy('v.severity')
      .getRawMany();
  }
}
