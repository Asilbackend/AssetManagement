import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsIP,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Max,
  Min,
} from 'class-validator';
import {
  AssetLifecycleStage,
  AssetStatus,
  AssetType,
  ComplianceFramework,
  Criticality,
} from '../../common/enums';

export class CreateAssetDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  assetCode?: string;

  @ApiProperty()
  @IsString()
  @Length(1, 200)
  hostname: string;

  @ApiProperty()
  @IsIP()
  ipAddress: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  macAddress?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  assetName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  assetGroup?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  assetCategory?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  assetSubtype?: string;

  @ApiProperty({ enum: AssetType })
  @IsEnum(AssetType)
  type: AssetType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  os?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  osVersion?: string;

  @ApiPropertyOptional({ enum: Criticality })
  @IsOptional()
  @IsEnum(Criticality)
  criticality?: Criticality;

  @ApiPropertyOptional({ enum: AssetStatus })
  @IsOptional()
  @IsEnum(AssetStatus)
  status?: AssetStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isInternetFacing?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  department: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  businessService?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isShadowAsset?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isManaged?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  serviceTier?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  exposureLevel?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  customAlertsEnabled?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  enhancedMonitoringEnabled?: boolean;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  prioritySoarPlaybooks?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  recommendedRemediation?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  regionId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  hasPrivilegedAccess?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  slaTargetMinutes?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  responseExpectations?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  complianceOwner?: string;

  @ApiPropertyOptional({ enum: AssetLifecycleStage })
  @IsOptional()
  @IsEnum(AssetLifecycleStage)
  lifecycleStage?: AssetLifecycleStage;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  complianceScore?: number;

  @ApiPropertyOptional({ enum: ComplianceFramework })
  @IsOptional()
  @IsEnum(ComplianceFramework)
  complianceFramework?: ComplianceFramework;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isCompliant?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  evidenceMapping?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gapSummary?: string;
}
