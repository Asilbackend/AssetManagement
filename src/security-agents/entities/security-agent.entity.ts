import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { AgentStatus, AgentType, WafStatus } from '../../common/enums';
import { Asset } from '../../assets/entities/asset.entity';

@Entity('security_agents')
export class SecurityAgent extends BaseEntity {
  @Column({ name: 'asset_id' })
  assetId: string;

  @ManyToOne(() => Asset, (a) => a.securityAgents, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'asset_id' })
  asset: Asset;

  @Column({ type: 'enum', enum: AgentType })
  type: AgentType;

  @Column({ type: 'enum', enum: AgentStatus, default: AgentStatus.ACTIVE })
  status: AgentStatus;
  @Column({
    name: 'waf_status',
    type: 'enum',
    enum: WafStatus,
    nullable: true,
  })
  wafStatus: WafStatus;

  @Column({ length: 50, nullable: true })
  version: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean; // status da ham active bor

  @Column({ name: 'last_seen_at', nullable: true })
  lastSeenAt: Date;
}
