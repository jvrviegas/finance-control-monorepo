import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { BudgetsService } from './budgets.service';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';
import { TransferBudgetDto } from './dto/transfer-budget.dto';
import { SupabaseAuthGuard } from '../auth/guards/supabase-auth.guard';
import {
  WorkspaceAccessGuard,
  RequireWorkspaceRoles,
} from '../auth/guards/workspace-access.guard';
import { WorkspaceRole } from '../workspace-members/entities/workspace-member.entity';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('workspaces/:workspaceId/budgets')
@UseGuards(SupabaseAuthGuard, WorkspaceAccessGuard)
export class BudgetsController {
  constructor(private readonly budgetsService: BudgetsService) {}

  @Post()
  @RequireWorkspaceRoles(
    WorkspaceRole.OWNER,
    WorkspaceRole.ADMIN,
    WorkspaceRole.EDITOR,
  )
  create(
    @Param('workspaceId') workspaceId: string,
    @Body() createBudgetDto: CreateBudgetDto,
  ) {
    return this.budgetsService.create(workspaceId, createBudgetDto);
  }

  @Post('transfer')
  @RequireWorkspaceRoles(
    WorkspaceRole.OWNER,
    WorkspaceRole.ADMIN,
    WorkspaceRole.EDITOR,
  )
  transfer(
    @Param('workspaceId') workspaceId: string,
    @CurrentUser() user: any,
    @Body() transferBudgetDto: TransferBudgetDto,
  ) {
    return this.budgetsService.transfer(workspaceId, user.userId, transferBudgetDto);
  }

  @Get()
  findAll(@Param('workspaceId') workspaceId: string) {
    return this.budgetsService.findAll(workspaceId);
  }

  @Get(':id')
  findOne(@Param('workspaceId') workspaceId: string, @Param('id') id: string) {
    return this.budgetsService.findOne(workspaceId, id);
  }

  @Patch(':id')
  @RequireWorkspaceRoles(
    WorkspaceRole.OWNER,
    WorkspaceRole.ADMIN,
    WorkspaceRole.EDITOR,
  )
  update(
    @Param('workspaceId') workspaceId: string,
    @Param('id') id: string,
    @Body() updateBudgetDto: UpdateBudgetDto,
  ) {
    return this.budgetsService.update(workspaceId, id, updateBudgetDto);
  }

  @Delete(':id')
  @RequireWorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  remove(@Param('workspaceId') workspaceId: string, @Param('id') id: string) {
    return this.budgetsService.remove(workspaceId, id);
  }
}