import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DataSource,
  MoreThanOrEqual,
  Repository,
  SelectQueryBuilder,
} from 'typeorm';
import { Asset, AssetSecurityPostureSummary } from './entities/asset.entity';
import { CreateAssetDto } from './dto/create-asset.dto';
import {
  AgentStatus,
  AgentType,
  AssetLifecycleStage,
  AssetRiskLevel,
  AssetStatus,
  AssetType,
  ComplianceFramework,
  Criticality,
  IncidentStatus,
  Severity,
  VulnStatus,
  WafStatus,
} from '../common/enums';
import { FilterAssetDto } from './dto/filter-asset.dto';
import { RiskScoreCalculator } from './risk-score-calculator.service';
import { UpdateAssetDto } from './dto/update-asset.dto';
import { AssetOwnership } from './entities/asset-ownership.entity';
import { AssetCompliance } from './entities/asset-compliance.entity';
import { AssetLifecycle } from './entities/asset-lifecycle.entity';
import { Vulnerability } from '../vulnerabilities/entities/vulnerability.entity';
import { Incident } from '../incidents/entities/incident.entity';

@Injectable()
export class AssetsService {
  constructor(
    @InjectRepository(Asset)
    private assetRepo: Repository<Asset>,
    @InjectRepository(AssetOwnership)
    private ownershipRepo: Repository<AssetOwnership>,
    @InjectRepository(AssetCompliance)
    private complianceRepo: Repository<AssetCompliance>,
    @InjectRepository(AssetLifecycle)
    private lifecycleRepo: Repository<AssetLifecycle>,
    @InjectRepository(Vulnerability)
    private vulnerabilityRepo: Repository<Vulnerability>,
    @InjectRepository(Incident)
    private incidentRepo: Repository<Incident>,
    private riskCalc: RiskScoreCalculator,
    private dataSource: DataSource,
  ) {}

  private applyAssetRegionUpdate(
    asset: Asset,
    dto: CreateAssetDto | UpdateAssetDto,
  ): void {
    if (!Object.prototype.hasOwnProperty.call(dto, 'regionId')) return;
    asset.regionId = (dto.regionId ?? null) as unknown as Asset['regionId'];
    delete (asset as Partial<Asset>).region;
  }

  private generateAssetCode(): string {
    const year = new Date().getFullYear();
    const random = Math.floor(10000 + Math.random() * 90000);
    return `AST-${year}-${random}`;
  }

  private getRiskLevel(score: number): AssetRiskLevel {
    if (score >= 80) return AssetRiskLevel.CRITICAL;
    if (score >= 60) return AssetRiskLevel.HIGH;
    if (score >= 30) return AssetRiskLevel.MEDIUM;
    return AssetRiskLevel.LOW;
  }

  private applyFilters(
    qb: SelectQueryBuilder<Asset>,
    filter: FilterAssetDto,
  ): SelectQueryBuilder<Asset> {
    if (filter.search) {
      qb.andWhere(
        `
          (
            asset.hostname ILIKE :q
            OR asset.ipAddress ILIKE :q
            OR asset.assetCode ILIKE :q
            OR asset.assetName ILIKE :q
          )
        `,
        { q: `%${filter.search}%` },
      );
    }
    if (filter.type) qb.andWhere('asset.type = :type', { type: filter.type });
    if (filter.status) {
      qb.andWhere('asset.status = :status', { status: filter.status });
    }
    if (filter.criticality) {
      qb.andWhere('asset.criticality = :criticality', {
        criticality: filter.criticality,
      });
    }
    if (filter.regionId) {
      qb.andWhere('asset.regionId = :regionId', { regionId: filter.regionId });
    }
    if (filter.isManaged !== undefined) {
      qb.andWhere('asset.isManaged = :isManaged', {
        isManaged: filter.isManaged,
      });
    }
    if (filter.isShadowAsset !== undefined) {
      qb.andWhere('asset.isShadowAsset = :isShadowAsset', {
        isShadowAsset: filter.isShadowAsset,
      });
    }
    if (filter.internetFacing !== undefined) {
      qb.andWhere('asset.isInternetFacing = :internetFacing', {
        internetFacing: filter.internetFacing,
      });
    }
    if (filter.criticalOnly) {
      qb.andWhere('asset.criticality = :criticality', {
        criticality: Criticality.HIGH,
      });
    }
    if (filter.complianceFramework) {
      qb.andWhere('compliance.framework = :framework', {
        framework: filter.complianceFramework,
      });
    }

    if (filter.riskLevel) {
      const ranges: Record<string, [number, number]> = {
        critical: [80, 100],
        high: [60, 79],
        medium: [30, 59],
        low: [0, 29],
      };
      const [min, max] = ranges[filter.riskLevel];
      qb.andWhere('asset.riskScore BETWEEN :min AND :max', { min, max });
    }

    return qb;
  }

  private buildSecurityPosture(asset: Pick<Asset, 'securityAgents'>) {
    const agents = asset.securityAgents ?? [];
    const activeAgents = agents.filter((agent) => agent.isActive);
    const supportedAgentCount = Object.values(AgentType).length;

    const findAgent = (type: AgentType) =>
      agents.find((agent) => agent.type === type);

    const edr = findAgent(AgentType.EDR);
    const antivirus = findAgent(AgentType.AV);
    const waf = findAgent(AgentType.WAF);
    const firewall = findAgent(AgentType.FIREWALL);
    const soar = findAgent(AgentType.SOAR);

    return {
      edrAgentStatus: edr?.status ?? 'no',
      antivirusStatus: antivirus?.status ?? 'no',
      wafStatus: waf?.wafStatus ?? 'no',
      firewallStatus: firewall?.status ?? 'no',
      soarIntegrationStatus: soar?.status ?? 'no',
      coveragePercent: Number(
        ((activeAgents.length / supportedAgentCount) * 100).toFixed(2),
      ),
    } satisfies AssetSecurityPostureSummary;
  }

  public attachSecurityPosture<T extends Asset>(asset: T): T {
    asset.securityPosture = this.buildSecurityPosture(asset);
    return asset;
  }

  private attachSecurityPostures<T extends Asset>(assets: T[]): T[] {
    return assets.map((asset) => this.attachSecurityPosture(asset));
  }

  private async syncRelatedRecords(
    asset: Asset,
    dto: CreateAssetDto | UpdateAssetDto,
  ): Promise<void> {
    const ownership = await this.ownershipRepo.findOne({
      where: { assetId: asset.id },
    });
    const nextOwnership = this.ownershipRepo.create({
      ...ownership,
      assetId: asset.id,
      ownerName: ownership?.ownerName,

      slaTargetMinutes:
        dto.slaTargetMinutes ?? ownership?.slaTargetMinutes ?? 0,
      responseExpectations:
        dto.responseExpectations ?? ownership?.responseExpectations,
      complianceOwner: dto.complianceOwner ?? ownership?.complianceOwner,
    });
    await this.ownershipRepo.save(nextOwnership);

    const lifecycle = await this.lifecycleRepo.findOne({
      where: { assetId: asset.id },
    });
    const nextLifecycle = this.lifecycleRepo.merge(
      lifecycle ?? new AssetLifecycle(),
      {
        assetId: asset.id,
        stage:
          dto.lifecycleStage ??
          lifecycle?.stage ??
          AssetLifecycleStage.DISCOVERY,
        discoveredAt: lifecycle?.discoveredAt ?? asset.createdAt,
        onboardedAt:
          lifecycle?.onboardedAt ??
          (dto.lifecycleStage === AssetLifecycleStage.ONBOARDING
            ? new Date()
            : undefined),
        monitoringStartedAt:
          lifecycle?.monitoringStartedAt ??
          (dto.lifecycleStage === AssetLifecycleStage.ACTIVE_MONITORING
            ? new Date()
            : undefined),
        decommissionedAt:
          asset.status === AssetStatus.DECOMMISSIONED
            ? (lifecycle?.decommissionedAt ?? new Date())
            : lifecycle?.decommissionedAt,
      },
    );
    await this.lifecycleRepo.save(nextLifecycle);

    if (dto.complianceFramework) {
      const compliance = await this.complianceRepo.findOne({
        where: { assetId: asset.id, framework: dto.complianceFramework },
      });
      const nextCompliance = this.complianceRepo.create({
        ...compliance,
        assetId: asset.id,
        framework: dto.complianceFramework,
        score: dto.complianceScore ?? compliance?.score ?? 0,
        isCompliant: dto.isCompliant ?? compliance?.isCompliant ?? false,
        evidenceMapping: dto.evidenceMapping ?? compliance?.evidenceMapping,
        gapSummary: dto.gapSummary ?? compliance?.gapSummary,
      });
      await this.complianceRepo.save(nextCompliance);
    }
  }

  async findAll(filter: FilterAssetDto) {
    const { page = 1, limit = 100 } = filter;

    const qb = this.assetRepo
      .createQueryBuilder('asset')
      .leftJoinAndSelect('asset.region', 'region')
      .leftJoinAndSelect('asset.securityAgents', 'securityAgents')
      .leftJoinAndSelect('asset.ownership', 'ownership')
      .leftJoinAndSelect('asset.complianceRecords', 'compliance')
      .orderBy('asset.riskScore', 'DESC')
      .addOrderBy('asset.createdAt', 'DESC');

    this.applyFilters(qb, filter);

    const [data, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data: this.attachSecurityPostures(data).map((data) => {
        return {
          id: data.id,
          hostname: data.hostname,
          ipAddress: data.ipAddress,
          type: data.type,
          region: data.region,
          riskScore: data.riskScore,
          status: data.status,
          assetCode: data.assetCode,
          department: data.department,
          securityPosture: data.securityPosture,
          criticality: data.criticality,
        };
      }),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<Asset> {
    const asset = await this.assetRepo.findOne({
      where: { id },
      relations: [
        'region',
        'securityAgents',
        'vulnerabilities',
        'incidents',
        'ownership',
        'complianceRecords',
        'lifecycle',
      ],
    });
    if (!asset) throw new NotFoundException(`Asset ${id} not found`);
    return this.attachSecurityPosture(asset);
  }

  async create(dto: CreateAssetDto): Promise<Asset> {
    const asset = this.assetRepo.create({
      ...dto,
      assetCode: dto.assetCode ?? this.generateAssetCode(),
      riskScore: 0,
    });
    this.applyAssetRegionUpdate(asset, dto);
    const saved = await this.assetRepo.save(asset);
    const hydrated = await this.findOne(saved.id);
    await this.syncRelatedRecords(hydrated, dto);
    await this.recalculateRisk(saved.id);
    return this.findOne(saved.id);
  }

  async update(id: string, dto: UpdateAssetDto): Promise<Asset> {
    const asset = await this.findOne(id);
    const { regionId: _regionId, ...restDto } = dto;

    Object.assign(asset, restDto);
    this.applyAssetRegionUpdate(asset, dto);

    await this.assetRepo.save(asset);
    const hydrated = await this.findOne(id);
    await this.syncRelatedRecords(hydrated, dto);
    await this.recalculateRisk(id);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const asset = await this.findOne(id);
    await this.assetRepo.remove(asset);
  }

  async recalculateRisk(assetId: string): Promise<number> {
    const asset = await this.assetRepo.findOne({
      where: { id: assetId },
      relations: [
        'securityAgents',
        'vulnerabilities',
        'incidents',
        'complianceRecords',
      ],
    });
    if (!asset) throw new NotFoundException();

    const score = this.riskCalc.calculate(asset);
    await this.assetRepo.update(assetId, { riskScore: score });
    return score;
  }

  async getOverviewStats() {
    const [total, online, offline, unmanaged, shadowCount, critical] =
      await Promise.all([
        this.assetRepo.count(),
        this.assetRepo.count({ where: { status: AssetStatus.ONLINE } }),
        this.assetRepo.count({ where: { status: AssetStatus.OFFLINE } }),
        this.assetRepo.count({ where: { isManaged: false } }),
        this.assetRepo.count({ where: { isShadowAsset: true } }),
        this.assetRepo.count({ where: { criticality: Criticality.HIGH } }),
      ]);

    const highRiskAssets = await this.assetRepo.find({
      where: {
        riskScore: MoreThanOrEqual(80),
      },
      order: { riskScore: 'DESC' },
      relations: ['region', 'securityAgents'],
    });

    const byRegion = await this.assetRepo.query(
      `
                SELECT COALESCE(r.name, 'No region')                       AS region,
                       COUNT(a.id)                                         AS total,
                       SUM(CASE WHEN a.risk_score >= 80 THEN 1 ELSE 0 END) AS critical,
                       AVG(a.risk_score)                                   AS avgRisk
                FROM assets a
                         LEFT JOIN regions r ON a.region_id = r.id
                GROUP BY COALESCE(r.name, 'No region')
                ORDER BY AVG(a.risk_score) DESC
            `, // $1 ga parametr
    );

    const coverageByTypeData = await this.dataSource.query<
      { type: string; counter: string }[]
    >(
      `
                SELECT sa.type,
                       COUNT(DISTINCT a.id) AS counter
                FROM assets a
                         JOIN security_agents sa ON sa.asset_id = a.id
                WHERE
                   -- WAF uchun faqat PROTECTED deb hisoblaymiz
                    (sa.type = 'waf' AND sa.waf_status = 'PROTECTED')
                   -- Boshqa agentlar uchun esa is_active = true
                   OR (sa.type != 'waf' AND sa.is_active = true)
                GROUP BY sa.type
                ORDER BY sa.type;
            `,
    );

    const agentCoverage = Object.values(AgentType).map((type) => {
      const match = coverageByTypeData.find((item) => item.type === type);
      const counter = Number(match?.counter ?? 0);
      return {
        type,
        coveragePercent:
          total === 0 ? 0 : Number(((counter / total) * 100).toFixed(2)),
      };
    });
    // Asset Types
    const assetTypeCounts = await this.assetRepo
      .createQueryBuilder('asset')
      .select('asset.type', 'type')
      .addSelect('COUNT(*)', 'count')
      .groupBy('asset.type')
      .getRawMany();
    const assetTypes = Object.values(AssetType).map((type: string) => {
      const row = assetTypeCounts.find((r) => r.type === type);
      const count = row ? Number(row.count) : 0;

      return {
        name: type.charAt(0).toUpperCase() + type.slice(1), // "Workstation", "Server"...
        value: count.toString(),
        percent: total > 0 ? Math.round((count / total) * 100) : 0,
      };
    });
    return {
      totals: { total, online, offline, critical },
      assetCoverage: agentCoverage,
      assetTypes: assetTypes,
      highRiskAssets: this.attachSecurityPostures(highRiskAssets),
      assetRiskHeatmap: byRegion,
      unmanagedShadowAssets: {
        unmanaged,
        shadow: shadowCount,
      },
    };
  }

  async getInventory(filter: FilterAssetDto) {
    return this.findAll(filter);
  }

  async getRiskScoring(filter: FilterAssetDto) {
    const qb = this.assetRepo
      .createQueryBuilder('asset')
      .leftJoinAndSelect('asset.region', 'region')
      .leftJoinAndSelect('asset.vulnerabilities', 'vulnerabilities')
      .leftJoinAndSelect('asset.incidents', 'incidents')
      .leftJoinAndSelect('asset.securityAgents', 'securityAgents');

    this.applyFilters(qb, filter);

    const assets = await qb.orderBy('asset.riskScore', 'DESC').getMany();

    const comparison = await this.assetRepo
      .createQueryBuilder('asset')
      .leftJoin('asset.region', 'region')
      .select('COALESCE(region.name, :unknown)', 'region')
      .addSelect('AVG(asset.riskScore)', 'avgRisk')
      .groupBy('region.name')
      .setParameter('unknown', 'Unknown')
      .orderBy('AVG(asset.riskScore)', 'DESC')
      .getRawMany();

    return {
      assets: assets.map((asset) => {
        return {
          id: asset.id,
          assetCode: asset.assetCode,
          hostname: asset.hostname,
          riskScore: asset.riskScore,
          riskLevel: this.getRiskLevel(asset.riskScore),
          riskFactors: this.getRiskFactors(asset.id),
        };
      }),
      regionalComparison: comparison,
    };
  }

  async getRiskFactors(id: string) {
    const asset = await this.findOne(id);
    return {
      openVulnerabilities: asset.vulnerabilities.filter(
        (item) => item.status === VulnStatus.OPEN,
      ).length,
      activeIncidents: asset.incidents.filter(
        (item) =>
          item.status !== IncidentStatus.RESOLVED &&
          item.status !== IncidentStatus.CLOSED,
      ).length,
      internetFacing: asset.isInternetFacing,
      privilegedAccess: asset.hasPrivilegedAccess,
      missingCriticalCoverage: !asset.securityAgents.some(
        (item) => item.type === AgentType.EDR && item.isActive,
      ),
    };
  }

  async getSecurityPosture(filter: FilterAssetDto) {
    const qb = this.assetRepo
      .createQueryBuilder('asset')
      .leftJoinAndSelect('asset.securityAgents', 'securityAgents')
      .leftJoinAndSelect('asset.region', 'region');

    this.applyFilters(qb, filter);

    const assets = this.attachSecurityPostures(
      await qb.orderBy('asset.riskScore', 'DESC').getMany(),
    );
    return {
      summary: {
        total: assets.length,
        protectedWithEdr: assets.filter((asset) =>
          asset.securityAgents?.some(
            (agent) => agent.type === AgentType.EDR && agent.isActive,
          ),
        ).length,
        antivirusRealtimeEnabled: assets.filter(
          (asset) =>
            asset.securityPosture?.antivirusStatus === AgentStatus.ACTIVE,
        ).length,
        wafCovered: assets.filter(
          (asset) => asset.securityPosture?.wafStatus === WafStatus.PROTECTED,
        ).length,
        firewallCompliant: assets.filter(
          (asset) =>
            asset.securityPosture?.firewallStatus === AgentStatus.ACTIVE,
        ).length,
      },
      assetsPosture: assets.map((a) => {
        return {
          assetCode: a.assetCode,
          securityPosture: a.securityPosture,
        };
      }),
    };
  }

  async getVulnerabilityView(filter: FilterAssetDto) {
    const qb = this.assetRepo
      .createQueryBuilder('asset')
      .leftJoinAndSelect('asset.vulnerabilities', 'vulnerabilities')
      .leftJoinAndSelect('asset.region', 'region');

    this.applyFilters(qb, filter);

    const assets = await qb.orderBy('asset.riskScore', 'DESC').getMany();

    return assets.map((asset) => {
      const activeVulnerabilities = asset.vulnerabilities.filter(
        (item) => item.status !== VulnStatus.PATCHED,
      );
      return {
        assetId: asset.id,
        assetCode: asset.assetCode,
        hostname: asset.hostname,
        activeVulnerabilities: activeVulnerabilities.length,
        cves: activeVulnerabilities.map((item) => item.cveId).filter(Boolean),
        maxCvss: Math.max(
          0,
          ...activeVulnerabilities.map((item) => item.cvssScore),
        ),
        patchMissingAssets: activeVulnerabilities.filter(
          (item) => item.patchAvailable,
        ).length,
        exploitAvailable: activeVulnerabilities.some(
          (item) => item.exploitAvailable,
        ),
        recommendedRemediation:
          asset.recommendedRemediation ??
          'Patch high CVSS vulnerabilities and validate compensating controls.',
      };
    });
  }

  async getIncidentCorrelation(filter: FilterAssetDto) {
    const qb = this.assetRepo
      .createQueryBuilder('asset')
      .leftJoinAndSelect('asset.incidents', 'incidents')
      .leftJoinAndSelect('asset.region', 'region');

    this.applyFilters(qb, filter);

    const assets = await qb.orderBy('asset.riskScore', 'DESC').getMany();

    return assets.map((asset) => ({
      assetId: asset.id,
      assetCode: asset.assetCode,
      hostname: asset.hostname,
      incidentsTimeline: asset.incidents
        .sort((a, b) => b.detectedAt.getTime() - a.detectedAt.getTime())
        .map((incident) => ({
          incidentId: incident.id,
          title: incident.title,
          severity: incident.severity,
          status: incident.status,
          detectedAt: incident.detectedAt,
          mitre: {
            tactic: incident.mitreTactic,
            technique: incident.mitreTechnique,
          },
        })),
      severityBreakdown: Object.values(Severity).map((severity) => ({
        severity,
        count: asset.incidents.filter(
          (incident) => incident.severity === severity,
        ).length,
      })),
      mitreAttackMapping: asset.incidents
        .filter((incident) => incident.mitreTechnique || incident.mitreTactic)
        .map((incident) => ({
          incidentId: incident.id,
          tactic: incident.mitreTactic,
          technique: incident.mitreTechnique,
        })),
      lateralMovementPaths: asset.incidents
        .filter((incident) =>
          incident.mitreTactic?.toLowerCase().includes('lateral'),
        )
        .map((incident) => incident.title),
    }));
  }

  async getCriticalAssets(filter: FilterAssetDto) {
    const assets = await this.assetRepo.find({
      where: { criticality: Criticality.HIGH },
      relations: ['region', 'ownership', 'securityAgents'],
      order: { riskScore: 'DESC' },
    });

    return this.attachSecurityPostures(assets)
      .filter((asset) => {
        if (filter.regionId && asset.regionId !== filter.regionId) return false;
        return true;
      })
      .map((asset) => ({
        ...asset,
        prioritySoarPlaybooks: asset.prioritySoarPlaybooks ?? [],
        enhancedMonitoring: asset.enhancedMonitoringEnabled,
        customAlerts: asset.customAlertsEnabled,
      }));
  }

  async getOwnershipMatrix(filter: FilterAssetDto) {
    const qb = this.assetRepo
      .createQueryBuilder('asset')
      .leftJoinAndSelect('asset.ownership', 'ownership')
      .leftJoinAndSelect('asset.region', 'region');

    this.applyFilters(qb, filter);
    const assets = await qb.orderBy('asset.createdAt', 'DESC').getMany();

    return assets.map((asset) => ({
      assetId: asset.id,
      assetCode: asset.assetCode,
      hostname: asset.hostname,
      owner: asset.ownership?.ownerName,
      ownerDepartment: asset.department,
      region: asset.region?.name,
      slaTargetMinutes: asset.ownership?.slaTargetMinutes ?? 0,
      responseExpectations: asset.ownership?.responseExpectations,
      complianceOwner: asset.ownership?.complianceOwner,
    }));
  }

  async getComplianceView(filter: FilterAssetDto) {
    const qb = this.assetRepo
      .createQueryBuilder('asset')
      .leftJoinAndSelect('asset.complianceRecords', 'compliance')
      .leftJoinAndSelect('asset.region', 'region');

    this.applyFilters(qb, filter);

    const assets = await qb.orderBy('asset.riskScore', 'DESC').getMany();
    return {
      frameworks: Object.values(ComplianceFramework),
      assets: assets.map((asset) => ({
        assetId: asset.id,
        assetCode: asset.assetCode,
        hostname: asset.hostname,
        complianceScore:
          asset.complianceRecords.length === 0
            ? 0
            : Math.round(
                asset.complianceRecords.reduce(
                  (sum, item) => sum + item.score,
                  0,
                ) / asset.complianceRecords.length,
              ),
        nonCompliantAssets: asset.complianceRecords.filter(
          (item) => !item.isCompliant,
        ),
        evidenceMapping: asset.complianceRecords.map((item) => ({
          framework: item.framework,
          evidenceMapping: item.evidenceMapping,
        })),
      })),
    };
  }

  async getLifecycleView(filter: FilterAssetDto) {
    const qb = this.assetRepo
      .createQueryBuilder('asset')
      .leftJoinAndSelect('asset.lifecycle', 'lifecycle')
      .leftJoinAndSelect('asset.incidents', 'incidents')
      .leftJoinAndSelect('asset.region', 'region');

    this.applyFilters(qb, filter);

    const assets = await qb.orderBy('asset.createdAt', 'DESC').getMany();

    return assets.map((asset) => ({
      assetId: asset.id,
      assetCode: asset.assetCode,
      hostname: asset.hostname,
      stage: asset.lifecycle?.stage ?? AssetLifecycleStage.DISCOVERY,
      discoveredAt: asset.lifecycle?.discoveredAt ?? asset.createdAt,
      onboardedAt: asset.lifecycle?.onboardedAt,
      monitoringStartedAt: asset.lifecycle?.monitoringStartedAt,
      incidentHistoryCount: asset.incidents.length,
      decommissionedAt: asset.lifecycle?.decommissionedAt,
    }));
  }

  async getReports(filter: FilterAssetDto) {
    const [inventory, risk, compliance, incidents] = await Promise.all([
      this.getInventory(filter),
      this.getRiskScoring(filter),
      this.getComplianceView(filter),
      this.getIncidentCorrelation(filter),
    ]);

    return {
      exportFormats: ['pdf', 'excel', 'csv'],
      reports: {
        assetInventoryReport: inventory,
        highRiskAssetsReport: risk.assets.filter(
          (asset) =>
            asset.riskLevel === AssetRiskLevel.CRITICAL ||
            asset.riskLevel === AssetRiskLevel.HIGH,
        ),
        coverageAndGaps: await this.getSecurityPosture(filter),
        complianceByRegion: compliance,
        incidentProneAssets: incidents
          .filter((asset) => asset.incidentsTimeline.length > 0)
          .sort(
            (a, b) => b.incidentsTimeline.length - a.incidentsTimeline.length,
          ),
      },
    };
  }

  async getStatsByRegion() {
    return this.assetRepo
      .createQueryBuilder('a')
      .leftJoin('a.region', 'r')
      .select('r.name', 'region')
      .addSelect('COUNT(a.id)', 'total')
      .addSelect('AVG(a.riskScore)', 'avgRisk')
      .addSelect(
        `count(CASE WHEN a.criticality = 'high' THEN 1 END)`,
        'critical',
      )
      .addSelect(`COUNT(CASE WHEN a.status = 'online' THEN 1 END)`, 'online')
      .groupBy('r.name')
      .orderBy('AVG(a.riskScore)', 'DESC')
      .getRawMany();
  }

  async recalculateRiskAllAssets() {
    for (const asset of await this.assetRepo.find()) {
      await this.recalculateRisk(asset.id);
    }
    return { recalculated: true };
  }

  async findOneWithRegion(assetId: string) {
    const asset = await this.assetRepo.findOne({
      where: {
        id: assetId,
      },
      relations: ['region', 'securityAgents'],
    });
    if (!asset) throw new NotFoundException(`Asset ${assetId} not found`);
    return asset;
  }
}
