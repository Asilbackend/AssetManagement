import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { Severity } from '../../common/enums';

export class CreateIncidentDto {
  @ApiProperty() @IsUUID() assetId: string;
  @ApiProperty() @IsString() title: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiProperty({ enum: Severity }) @IsEnum(Severity) severity: Severity;
  @ApiPropertyOptional() @IsOptional() @IsString() mitreTactic?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() mitreTechnique?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() assignedToId?: string;
}
