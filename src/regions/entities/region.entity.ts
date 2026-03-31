import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { District } from './district.entity';

@Entity('regions')
export class Region extends BaseEntity {
  @Column({ length: 100 })
  name: string;

  @Column({ length: 10, unique: true })
  code: string;

  @OneToMany(() => District, (d) => d.region)
  districts: District[];
}
