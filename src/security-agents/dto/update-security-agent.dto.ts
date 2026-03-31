import { PartialType } from '@nestjs/swagger';
import { CreateSecurityAgentDto } from './create-security-agent.dto';

export class UpdateSecurityAgentDto extends PartialType(CreateSecurityAgentDto) {}
