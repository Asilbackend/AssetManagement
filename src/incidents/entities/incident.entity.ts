import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { IncidentStatus, Severity } from '../../common/enums';
import { Asset } from '../../assets/entities/asset.entity';
import { User } from '../../users/entities/user.entity';

@Entity('incidents')
export class Incident extends BaseEntity {
  @Column({ name: 'asset_id' })
  assetId: string;

  @ManyToOne(() => Asset, (a) => a.incidents, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'asset_id' })
  asset: Asset;

  @Column({ length: 300 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'enum', enum: Severity })
  @Index()
  severity: Severity;

  @Column({ type: 'enum', enum: IncidentStatus, default: IncidentStatus.OPEN })
  status: IncidentStatus;

  @Column({ name: 'mitre_tactic', length: 100, nullable: true })
  mitreTactic: string;

  @Column({ name: 'mitre_technique', length: 100, nullable: true })
  mitreTechnique: string;

  @Column({ name: 'assigned_to', nullable: true })
  assignedToId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'assigned_to' })
  assignedTo: User;

  @Column({
    name: 'detected_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  detectedAt: Date;

  @Column({ name: 'resolved_at', nullable: true })
  resolvedAt: Date;
}
