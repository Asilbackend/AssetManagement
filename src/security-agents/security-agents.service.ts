import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Repository } from 'typeorm';
import { CreateSecurityAgentDto } from './dto/create-security-agent.dto';
import { UpdateSecurityAgentDto } from './dto/update-security-agent.dto';
import { SecurityAgent } from './entities/security-agent.entity';
import { Asset } from '../assets/entities/asset.entity';
import { FilterSecurityAgentDto } from './dto/filter-security-agent.dto';
import { RISK_RECALCULATE_EVENT } from '../common/events';

@Injectable()
export class SecurityAgentsService {
  constructor(
    @InjectRepository(SecurityAgent)
    private readonly securityAgentRepo: Repository<SecurityAgent>,
    @InjectRepository(Asset)
    private readonly assetRepo: Repository<Asset>,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  private async ensureAssetExists(assetId: string) {
    const asset = await this.assetRepo.findOne({ where: { id: assetId } });
    if (!asset) {
      throw new NotFoundException(`Asset ${assetId} not found`);
    }
    return asset;
  }

  private async emitRiskRecalculation(assetId: string) {
    this.eventEmitter.emit(RISK_RECALCULATE_EVENT, { assetId });
  }

  async create(createSecurityAgentDto: CreateSecurityAgentDto) {
    await this.ensureAssetExists(createSecurityAgentDto.assetId);
    const securityAgent = this.securityAgentRepo.create({
      ...createSecurityAgentDto,
      lastSeenAt: createSecurityAgentDto.lastSeenAt
        ? new Date(createSecurityAgentDto.lastSeenAt)
        : undefined,
    });
    const saved = await this.securityAgentRepo.save(securityAgent);
    await this.emitRiskRecalculation(saved.assetId);
    return this.findOne(saved.id);
  }

  async findAll(filter: FilterSecurityAgentDto) {
    const { page = 1, limit = 20 } = filter;
    const qb = this.securityAgentRepo
      .createQueryBuilder('securityAgent')
      .leftJoinAndSelect('securityAgent.asset', 'asset')
      .orderBy('securityAgent.createdAt', 'DESC');

    if (filter.assetId) {
      qb.andWhere('securityAgent.assetId = :assetId', { assetId: filter.assetId });
    }
    if (filter.type) {
      qb.andWhere('securityAgent.type = :type', { type: filter.type });
    }
    if (filter.status) {
      qb.andWhere('securityAgent.status = :status', { status: filter.status });
    }
    if (filter.isActive !== undefined) {
      qb.andWhere('securityAgent.isActive = :isActive', {
        isActive: filter.isActive,
      });
    }

    const [data, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const securityAgent = await this.securityAgentRepo.findOne({
      where: { id },
      relations: ['asset'],
    });
    if (!securityAgent) {
      throw new NotFoundException(`Security agent ${id} not found`);
    }
    return securityAgent;
  }

  async update(id: string, updateSecurityAgentDto: UpdateSecurityAgentDto) {
    const securityAgent = await this.findOne(id);

    if (updateSecurityAgentDto.assetId) {
      await this.ensureAssetExists(updateSecurityAgentDto.assetId);
    }

    Object.assign(securityAgent, {
      ...updateSecurityAgentDto,
      lastSeenAt: updateSecurityAgentDto.lastSeenAt
        ? new Date(updateSecurityAgentDto.lastSeenAt)
        : securityAgent.lastSeenAt,
    });

    const saved = await this.securityAgentRepo.save(securityAgent);
    await this.emitRiskRecalculation(saved.assetId);
    return this.findOne(saved.id);
  }

  async remove(id: string) {
    const securityAgent = await this.findOne(id);
    await this.securityAgentRepo.remove(securityAgent);
    await this.emitRiskRecalculation(securityAgent.assetId);
    return { deleted: true, id };
  }
}
