import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';

export class CreateDistrictDto {
  @ApiProperty() @IsString() @Length(1, 100) name: string;
  @ApiProperty() @IsString() regionId: string;
}
