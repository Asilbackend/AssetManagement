import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreateAssetDto } from './create-asset.dto';
import { AssetStatus } from '../../common/enums';
import { IsEnum, IsOptional } from 'class-validator';

export class UpdateAssetDto extends PartialType(CreateAssetDto) {
  @ApiPropertyOptional({ enum: AssetStatus })
  @IsOptional()
  @IsEnum(AssetStatus)
  status?: AssetStatus;
}
