import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { ComplianceFramework } from '../../common/enums';
import { Asset } from './asset.entity';

@Entity('asset_compliance')
export class AssetCompliance extends BaseEntity {
  @Column({ name: 'asset_id' })
  @Index()
  assetId: string;

  @ManyToOne(() => Asset, (asset) => asset.complianceRecords, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'asset_id' })
  asset: Asset;

  @Column({ type: 'enum', enum: ComplianceFramework })
  framework: ComplianceFramework;

  @Column({ name: 'score', type: 'int', default: 0 })
  score: number;

  @Column({ name: 'is_compliant', default: false })
  isCompliant: boolean;

  @Column({ name: 'evidence_mapping', type: 'text', nullable: true })
  evidenceMapping: string;

  @Column({ name: 'gap_summary', type: 'text', nullable: true })
  gapSummary: string;
}
