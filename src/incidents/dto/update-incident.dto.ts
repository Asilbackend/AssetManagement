import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreateIncidentDto } from './create-incident.dto';
import { IncidentStatus } from '../../common/enums';
import { IsEnum, IsOptional } from 'class-validator';

export class UpdateIncidentDto extends PartialType(CreateIncidentDto) {
  @ApiPropertyOptional({ enum: IncidentStatus })
  @IsOptional()
  @IsEnum(IncidentStatus)
  status?: IncidentStatus;
}
