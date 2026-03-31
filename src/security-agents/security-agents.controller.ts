import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SecurityAgentsService } from './security-agents.service';
import { CreateSecurityAgentDto } from './dto/create-security-agent.dto';
import { UpdateSecurityAgentDto } from './dto/update-security-agent.dto';
import { FilterSecurityAgentDto } from './dto/filter-security-agent.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.gurad';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../common/enums';

@ApiTags('Security Agents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('security-agents')
export class SecurityAgentsController {
  constructor(private readonly securityAgentsService: SecurityAgentsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.ANALYST)
  @ApiOperation({ summary: 'Create security agent' })
  create(@Body() createSecurityAgentDto: CreateSecurityAgentDto) {
    return this.securityAgentsService.create(createSecurityAgentDto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.ANALYST, UserRole.VIEWER)
  @ApiOperation({ summary: 'List security agents' })
  findAll(@Query() filter: FilterSecurityAgentDto) {
    return this.securityAgentsService.findAll(filter);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.ANALYST, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get security agent by id' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.securityAgentsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.ANALYST)
  @ApiOperation({ summary: 'Update security agent' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateSecurityAgentDto: UpdateSecurityAgentDto,
  ) {
    return this.securityAgentsService.update(id, updateSecurityAgentDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete security agent' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.securityAgentsService.remove(id);
  }
}
