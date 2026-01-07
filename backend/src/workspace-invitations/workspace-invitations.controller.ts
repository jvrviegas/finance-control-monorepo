import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { WorkspaceInvitationsService } from './workspace-invitations.service';
import { CreateInvitationDto } from './dto/create-invitation.dto';
import { SupabaseAuthGuard } from '../auth/guards/supabase-auth.guard';
import {
  WorkspaceAccessGuard,
  RequireWorkspaceRoles,
} from '../auth/guards/workspace-access.guard';
import { WorkspaceRole } from '../workspace-members/entities/workspace-member.entity';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('workspaces/:workspaceId/invitations')
@UseGuards(SupabaseAuthGuard, WorkspaceAccessGuard)
export class WorkspaceInvitationsController {
  constructor(
    private readonly invitationsService: WorkspaceInvitationsService,
  ) {}

  @Post()
  @RequireWorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  create(
    @Param('workspaceId') workspaceId: string,
    @CurrentUser() user: any,
    @Body() createInvitationDto: CreateInvitationDto,
  ) {
    return this.invitationsService.create(
      workspaceId,
      user.userId,
      createInvitationDto,
    );
  }

  @Get()
  findAll(@Param('workspaceId') workspaceId: string) {
    return this.invitationsService.findAll(workspaceId);
  }

  @Delete(':id')
  @RequireWorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  remove(@Param('workspaceId') workspaceId: string, @Param('id') id: string) {
    return this.invitationsService.remove(workspaceId, id);
  }
}

@Controller('invitations')
export class PublicInvitationsController {
  constructor(
    private readonly invitationsService: WorkspaceInvitationsService,
  ) {}

  @Get(':token')
  findOne(@Param('token') token: string) {
    return this.invitationsService.findOneByToken(token);
  }

  @Post(':token/accept')
  @UseGuards(SupabaseAuthGuard)
  accept(@Param('token') token: string, @CurrentUser() user: any) {
    return this.invitationsService.accept(token, user.userId);
  }
}