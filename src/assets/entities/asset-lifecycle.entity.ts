import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { AssetLifecycleStage } from '../../common/enums';
import { Asset } from './asset.entity';

@Entity('asset_lifecycle')
export class AssetLifecycle extends BaseEntity {
  @Column({ name: 'asset_id', unique: true })
  assetId: string;

  @OneToOne(() => Asset, (asset) => asset.lifecycle, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'asset_id' })
  asset: Asset;

  @Column({
    type: 'enum',
    enum: AssetLifecycleStage,
    default: AssetLifecycleStage.DISCOVERY,
  })
  stage: AssetLifecycleStage;

  @Column({ name: 'discovered_at', type: 'timestamp', nullable: true })
  discoveredAt: Date;

  @Column({ name: 'onboarded_at', type: 'timestamp', nullable: true })
  onboardedAt: Date;

  @Column({ name: 'monitoring_started_at', type: 'timestamp', nullable: true })
  monitoringStartedAt: Date;

  @Column({ name: 'decommissioned_at', type: 'timestamp', nullable: true })
  decommissionedAt: Date;

  @Column({ name: 'notes', type: 'text', nullable: true })
  notes: string;
}
