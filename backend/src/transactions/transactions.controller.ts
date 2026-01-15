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
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { SupabaseAuthGuard } from '../auth/guards/supabase-auth.guard';
import {
  WorkspaceAccessGuard,
  RequireWorkspaceRoles,
} from '../auth/guards/workspace-access.guard';
import { WorkspaceRole } from '../workspace-members/entities/workspace-member.entity';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';

@Controller('workspaces/:workspaceId/transactions')
@UseGuards(SupabaseAuthGuard, WorkspaceAccessGuard)
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Post()
  @RequireWorkspaceRoles(
    WorkspaceRole.OWNER,
    WorkspaceRole.ADMIN,
    WorkspaceRole.EDITOR,
  )
  create(
    @Param('workspaceId') workspaceId: string,
    @CurrentUser() user: any,
    @Body() createTransactionDto: CreateTransactionDto,
  ) {
    return this.transactionsService.create(workspaceId, user.userId, createTransactionDto);
  }

  @Get()
  findAll(
    @Param('workspaceId') workspaceId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.transactionsService.findAll(workspaceId, paginationDto);
  }

  @Get(':id')
  findOne(@Param('workspaceId') workspaceId: string, @Param('id') id: string) {
    return this.transactionsService.findOne(workspaceId, id);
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
    @CurrentUser() user: any,
    @Body() updateTransactionDto: UpdateTransactionDto,
  ) {
    return this.transactionsService.update(
      workspaceId,
      id,
      user.userId,
      updateTransactionDto,
    );
  }

  @Delete(':id')
  @RequireWorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  remove(
    @Param('workspaceId') workspaceId: string, 
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    return this.transactionsService.remove(workspaceId, id, user.userId);
  }
}