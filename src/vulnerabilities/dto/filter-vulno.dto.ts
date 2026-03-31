import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsUUID,
  Max,
  Min,
} from 'class-validator';
import { Severity, VulnStatus } from '../../common/enums';
import { Type } from 'class-transformer';

export class FilterVulnDto {
  @ApiPropertyOptional() @IsOptional() @IsUUID() assetId?: string;
  @ApiPropertyOptional({ enum: Severity })
  @IsOptional()
  @IsEnum(Severity)
  severity?: Severity;
  @ApiPropertyOptional({ enum: VulnStatus })
  @IsOptional()
  @IsEnum(VulnStatus)
  status?: VulnStatus;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() exploitAvailable?: boolean;
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}
