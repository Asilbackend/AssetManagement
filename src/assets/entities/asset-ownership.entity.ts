import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Asset } from './asset.entity';

@Entity('asset_ownerships')
export class AssetOwnership extends BaseEntity {
  @Column({ name: 'asset_id', unique: true })
  assetId: string;

  @OneToOne(() => Asset, (asset) => asset.ownership, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'asset_id' })
  asset: Asset;

  @Column({ name: 'owner_name', length: 200, nullable: true })
  ownerName: string;

  @Column({ name: 'sla_target_minutes', type: 'int', default: 0 })
  slaTargetMinutes: number;

  @Column({ name: 'response_expectations', type: 'text', nullable: true })
  responseExpectations: string;

  @Column({ name: 'compliance_owner', length: 200, nullable: true })
  complianceOwner: string;
}
