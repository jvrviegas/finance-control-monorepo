import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { RecurringTransactionsService } from './recurring-transactions.service';
import { CreateRecurringTransactionDto } from './dto/create-recurring-transaction.dto';
import { UpdateRecurringTransactionDto } from './dto/update-recurring-transaction.dto';
import { SupabaseAuthGuard } from '../auth/guards/supabase-auth.guard';
import {
  WorkspaceAccessGuard,
  RequireWorkspaceRoles,
} from '../auth/guards/workspace-access.guard';
import { WorkspaceRole } from '../workspace-members/entities/workspace-member.entity';
import { RecurringTransactionType } from './entities/recurring-transaction.entity';

@Controller('workspaces/:workspaceId/recurring-transactions')
@UseGuards(SupabaseAuthGuard, WorkspaceAccessGuard)
export class RecurringTransactionsController {
  constructor(
    private readonly recurringTransactionsService: RecurringTransactionsService,
  ) {}

  @Post()
  @RequireWorkspaceRoles(
    WorkspaceRole.OWNER,
    WorkspaceRole.ADMIN,
    WorkspaceRole.EDITOR,
  )
  create(
    @Param('workspaceId') workspaceId: string,
    @Body() createDto: CreateRecurringTransactionDto,
  ) {
    return this.recurringTransactionsService.create(workspaceId, createDto);
  }

  @Get()
  findAll(
    @Param('workspaceId') workspaceId: string,
    @Query('type') type?: RecurringTransactionType,
    @Query('activeOnly') activeOnly?: string,
  ) {
    if (activeOnly === 'true') {
      return this.recurringTransactionsService.findActive(workspaceId);
    }
    return this.recurringTransactionsService.findAll(workspaceId, type);
  }

  @Get(':id')
  findOne(@Param('workspaceId') workspaceId: string, @Param('id') id: string) {
    return this.recurringTransactionsService.findOne(workspaceId, id);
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
    @Body() updateDto: UpdateRecurringTransactionDto,
  ) {
    return this.recurringTransactionsService.update(workspaceId, id, updateDto);
  }

  @Patch(':id/toggle')
  @RequireWorkspaceRoles(
    WorkspaceRole.OWNER,
    WorkspaceRole.ADMIN,
    WorkspaceRole.EDITOR,
  )
  toggleActive(
    @Param('workspaceId') workspaceId: string,
    @Param('id') id: string,
  ) {
    return this.recurringTransactionsService.toggleActive(workspaceId, id);
  }

  @Delete(':id')
  @RequireWorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  remove(@Param('workspaceId') workspaceId: string, @Param('id') id: string) {
    return this.recurringTransactionsService.remove(workspaceId, id);
  }
}
