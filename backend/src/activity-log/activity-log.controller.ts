import { Controller, Get, Param, UseGuards, Query } from '@nestjs/common';
import { ActivityLogService } from './activity-log.service';
import { SupabaseAuthGuard } from '../auth/guards/supabase-auth.guard';
import {
  WorkspaceAccessGuard,
  RequireWorkspaceRoles,
} from '../auth/guards/workspace-access.guard';
import { WorkspaceRole } from '../workspace-members/entities/workspace-member.entity';
import { PaginationDto } from '../common/dto/pagination.dto';

@Controller('workspaces/:workspaceId/activity-log')
@UseGuards(SupabaseAuthGuard, WorkspaceAccessGuard)
export class ActivityLogController {
  constructor(private readonly activityLogService: ActivityLogService) {}

  @Get()
  @RequireWorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  findAll(
    @Param('workspaceId') workspaceId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.activityLogService.findAllByWorkspace(workspaceId, paginationDto);
  }
}