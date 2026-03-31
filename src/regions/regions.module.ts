import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Region } from './entities/region.entity';
import { RegionsService } from './regions.service';
import { RegionsController } from './regions.controller';
import { District } from './entities/district.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Region, District])],
  controllers: [RegionsController],
  providers: [RegionsService],
  exports: [RegionsService],
})
export class RegionsModule {}
