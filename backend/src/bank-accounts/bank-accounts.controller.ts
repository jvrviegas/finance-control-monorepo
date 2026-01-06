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
import { BankAccountsService } from './bank-accounts.service';
import { CreateBankAccountDto } from './dto/create-bank-account.dto';
import { UpdateBankAccountDto } from './dto/update-bank-account.dto';
import { SupabaseAuthGuard } from '../auth/guards/supabase-auth.guard';
import {
  WorkspaceAccessGuard,
  RequireWorkspaceRoles,
} from '../auth/guards/workspace-access.guard';
import { CurrentWorkspaceMember } from '../auth/decorators/workspace-member.decorator';
import {
  WorkspaceMember,
  WorkspaceRole,
} from '../workspace-members/entities/workspace-member.entity';

@Controller('workspaces/:workspaceId/bank-accounts')
@UseGuards(SupabaseAuthGuard, WorkspaceAccessGuard)
export class BankAccountsController {
  constructor(private readonly bankAccountsService: BankAccountsService) {}

  @Post()
  @RequireWorkspaceRoles(
    WorkspaceRole.OWNER,
    WorkspaceRole.ADMIN,
    WorkspaceRole.EDITOR,
  )
  create(
    @Param('workspaceId') workspaceId: string,
    @Body() createBankAccountDto: CreateBankAccountDto,
    @CurrentWorkspaceMember() member: WorkspaceMember,
  ) {
    return this.bankAccountsService.create(createBankAccountDto, workspaceId);
  }

  @Get()
  findAll(@Param('workspaceId') workspaceId: string) {
    return this.bankAccountsService.findAll(workspaceId);
  }

  @Get(':id')
  findOne(@Param('workspaceId') workspaceId: string, @Param('id') id: string) {
    return this.bankAccountsService.findOne(id, workspaceId);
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
    @Body() updateBankAccountDto: UpdateBankAccountDto,
  ) {
    return this.bankAccountsService.update(
      id,
      updateBankAccountDto,
      workspaceId,
    );
  }

  @Delete(':id')
  @RequireWorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  remove(@Param('workspaceId') workspaceId: string, @Param('id') id: string) {
    return this.bankAccountsService.remove(id, workspaceId);
  }

  @Get(':id/balance')
  getBalance(
    @Param('workspaceId') workspaceId: string,
    @Param('id') id: string,
  ) {
    return this.bankAccountsService.getBalance(id, workspaceId);
  }
}
