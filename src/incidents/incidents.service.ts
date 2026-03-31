import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Incident } from './entities/incident.entity';
import { IncidentStatus } from '../common/enums';
import { CreateIncidentDto } from './dto/create-incident.dto';
import { UpdateIncidentDto } from './dto/update-incident.dto';
import { FilterIncidentDto } from './dto/filter-incident.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { RISK_RECALCULATE_EVENT } from '../common/events';

@Injectable()
export class IncidentsService {
  constructor(
    @InjectRepository(Incident)
    private incidentRepo: Repository<Incident>,
    private eventEmitter: EventEmitter2,
  ) {}

  async findAll(filter: FilterIncidentDto) {
    const { page = 1, limit = 20 } = filter;
    const qb = this.incidentRepo
      .createQueryBuilder('i')
      .leftJoinAndSelect('i.asset', 'asset')
      .leftJoinAndSelect('asset.region', 'region')
      .leftJoinAndSelect('i.assignedTo', 'assignedTo')
      .orderBy('i.detectedAt', 'DESC');

    if (filter.assetId)
      qb.andWhere('i.assetId = :assetId', { assetId: filter.assetId });
    if (filter.severity)
      qb.andWhere('i.severity = :severity', { severity: filter.severity });
    if (filter.status)
      qb.andWhere('i.status = :status', { status: filter.status });
    if (filter.regionId)
      qb.andWhere('asset.regionId = :regionId', { regionId: filter.regionId });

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
    const incident = await this.incidentRepo.findOne({
      where: { id },
      relations: ['asset', 'asset.region', 'assignedTo'],
    });
    if (!incident) throw new NotFoundException(`Incident ${id} not found`);
    return incident;
  }

  async create(dto: CreateIncidentDto) {
    const incident = this.incidentRepo.create(dto);
    const incidentSaved = await this.incidentRepo.save(incident);
    this.eventEmitter.emit(RISK_RECALCULATE_EVENT, {
      assetId: incidentSaved.assetId,
    });
    return incidentSaved;
  }

  async update(id: string, dto: UpdateIncidentDto) {
    const incident = await this.findOne(id);
    const { assetId, assignedToId, ...restDto } = dto;

    Object.assign(incident, restDto);

    if (Object.prototype.hasOwnProperty.call(dto, 'assetId') && assetId) {
      incident.assetId = assetId;
      delete (incident as Partial<Incident>).asset;
    }

    if (Object.prototype.hasOwnProperty.call(dto, 'assignedToId')) {
      incident.assignedToId = (assignedToId ?? null) as Incident['assignedToId'];
      delete (incident as Partial<Incident>).assignedTo;
    }

    if (dto.status === IncidentStatus.RESOLVED && !incident.resolvedAt) {
      incident.resolvedAt = new Date();
    }
    const incidentSaved = await this.incidentRepo.save(incident);
    this.eventEmitter.emit(RISK_RECALCULATE_EVENT, {
      assetId: incidentSaved.assetId,
    });
    return incidentSaved;
  }

  async getStats() {
    const bySeverity = await this.incidentRepo
      .createQueryBuilder('i')
      .select('i.severity', 'severity')
      .addSelect('COUNT(*)', 'count')
      .groupBy('i.severity')
      .getRawMany();

    const byStatus = await this.incidentRepo
      .createQueryBuilder('i')
      .select('i.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('i.status')
      .getRawMany();

    return { bySeverity, byStatus };
  }
}
