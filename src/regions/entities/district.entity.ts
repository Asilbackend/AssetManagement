import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { Region } from './region.entity';
import { BaseEntity } from '../../common/entities/base.entity';

@Entity('districts')
export class District extends BaseEntity {
  @Column({ length: 100 })
  name: string;

  @Column({ name: 'region_id' })
  regionId: string;

  @ManyToOne(() => Region, (r) => r.districts)
  @JoinColumn({ name: 'region_id' })
  region: Region;
}
