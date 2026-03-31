import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { AssetStatus, AssetType, Criticality } from '../../common/enums';
import { Region } from '../../regions/entities/region.entity';
import { Vulnerability } from '../../vulnerabilities/entities/vulnerability.entity';
import { Incident } from '../../incidents/entities/incident.entity';
import { SecurityAgent } from '../../security-agents/entities/security-agent.entity';
import { AssetOwnership } from './asset-ownership.entity';
import { AssetCompliance } from './asset-compliance.entity';
import { AssetLifecycle } from './asset-lifecycle.entity';

export interface AssetSecurityPostureSummary {
  edrAgentStatus: string | null;
  antivirusStatus: string | null;
  wafStatus: string | null;
  firewallStatus: string | null;
  soarIntegrationStatus: string | null;
  coveragePercent: number;
}

@Entity('assets')
export class Asset extends BaseEntity {
  @Column({ name: 'asset_code', unique: true, length: 50 })
  @Index()
  assetCode: string;

  @Column({ length: 200 })
  @Index()
  hostname: string;

  @Column({ name: 'ip_address', length: 45 })
  @Index()
  ipAddress: string;

  @Column({ name: 'mac_address', length: 20, nullable: true })
  macAddress: string;

  @Column({ type: 'enum', enum: AssetType })
  type: AssetType;

  @Column({ length: 100, nullable: true })
  os: string;

  @Column({ name: 'os_version', length: 100, nullable: true })
  osVersion: string;

  @Column({ type: 'enum', enum: AssetStatus, default: AssetStatus.ONLINE })
  status: AssetStatus;

  @Column({ type: 'enum', enum: Criticality, default: Criticality.MEDIUM })
  criticality: Criticality;

  @Column({ name: 'risk_score', type: 'int', default: 0 })
  @Index()
  riskScore: number;

  @Column({ name: 'is_internet_facing', default: false })
  isInternetFacing: boolean;

  @Column({ name: 'asset_name', length: 200, nullable: true })
  assetName: string;

  @Column({ name: 'asset_group', length: 100, nullable: true })
  assetGroup: string;

  @Column({ name: 'department', length: 200, nullable: true })
  department: string;

  @Column({ name: 'asset_category', length: 100, nullable: true })
  assetCategory: string;

  @Column({ name: 'asset_subtype', length: 100, nullable: true })
  assetSubtype: string;

  @Column({ name: 'business_service', length: 150, nullable: true })
  businessService: string;

  @Column({ name: 'is_shadow_asset', default: false })
  isShadowAsset: boolean;

  @Column({ name: 'is_managed', default: true })
  isManaged: boolean;

  @Column({ name: 'last_seen_at', type: 'timestamp', nullable: true })
  lastSeenAt: Date;

  @Column({ name: 'service_tier', length: 50, nullable: true })
  serviceTier: string;

  @Column({ name: 'exposure_level', length: 50, nullable: true })
  exposureLevel: string;

  @Column({ name: 'custom_alerts_enabled', default: false })
  customAlertsEnabled: boolean;

  @Column({ name: 'enhanced_monitoring_enabled', default: false })
  enhancedMonitoringEnabled: boolean;

  @Column({
    name: 'priority_soar_playbooks',
    type: 'simple-array',
    nullable: true,
  })
  prioritySoarPlaybooks: string[];

  @Column({ name: 'recommended_remediation', type: 'text', nullable: true })
  recommendedRemediation: string;

  // Relations
  @Column({ name: 'region_id', nullable: true })
  regionId: string;

  @ManyToOne(() => Region, { nullable: true })
  @JoinColumn({ name: 'region_id' })
  region: Region;

  @Column({ name: 'has_privileged_access', default: false })
  hasPrivilegedAccess: boolean;

  @OneToMany(() => Vulnerability, (v) => v.asset)
  vulnerabilities: Vulnerability[];

  @OneToMany(() => Incident, (i) => i.asset)
  incidents: Incident[];

  @OneToMany(() => SecurityAgent, (a) => a.asset)
  securityAgents: SecurityAgent[];

  @OneToOne(() => AssetOwnership, (ownership) => ownership.asset)
  ownership: AssetOwnership;

  @OneToMany(() => AssetCompliance, (compliance) => compliance.asset)
  complianceRecords: AssetCompliance[];

  @OneToOne(() => AssetLifecycle, (lifecycle) => lifecycle.asset)
  lifecycle: AssetLifecycle;

  securityPosture?: AssetSecurityPostureSummary;
}
