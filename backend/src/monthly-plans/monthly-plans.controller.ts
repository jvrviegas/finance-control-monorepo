import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { MonthlyPlansService } from './monthly-plans.service';
import { CreateMonthlyPlanDto } from './dto/create-monthly-plan.dto';
import { UpdateMonthlyPlanDto } from './dto/update-monthly-plan.dto';
import { CreatePlannedBudgetDto } from './dto/create-planned-budget.dto';
import { UpdatePlannedBudgetDto } from './dto/update-planned-budget.dto';
import { CreateBudgetLineItemDto } from './dto/create-budget-line-item.dto';
import { UpdateBudgetLineItemDto } from './dto/update-budget-line-item.dto';
import { CreatePlannedIncomeDto } from './dto/create-planned-income.dto';
import { UpdatePlannedIncomeDto } from './dto/update-planned-income.dto';
import { ImportPlanDto } from './dto/import-plan.dto';
import { SupabaseAuthGuard } from '../auth/guards/supabase-auth.guard';
import {
  WorkspaceAccessGuard,
  RequireWorkspaceRoles,
} from '../auth/guards/workspace-access.guard';
import { WorkspaceRole } from '../workspace-members/entities/workspace-member.entity';

@Controller('workspaces/:workspaceId/monthly-plans')
@UseGuards(SupabaseAuthGuard, WorkspaceAccessGuard)
export class MonthlyPlansController {
  constructor(private readonly monthlyPlansService: MonthlyPlansService) {}

  // ==================== Monthly Plans ====================

  @Post()
  @RequireWorkspaceRoles(
    WorkspaceRole.OWNER,
    WorkspaceRole.ADMIN,
    WorkspaceRole.EDITOR,
  )
  createPlan(
    @Param('workspaceId') workspaceId: string,
    @Body() createDto: CreateMonthlyPlanDto,
  ) {
    return this.monthlyPlansService.createPlan(workspaceId, createDto);
  }

  @Get()
  findAllPlans(@Param('workspaceId') workspaceId: string) {
    return this.monthlyPlansService.findAllPlans(workspaceId);
  }

  @Get(':year/:month')
  findPlanByMonth(
    @Param('workspaceId') workspaceId: string,
    @Param('year', ParseIntPipe) year: number,
    @Param('month', ParseIntPipe) month: number,
  ) {
    return this.monthlyPlansService.findPlanByMonth(workspaceId, year, month);
  }

  @Get(':id')
  findPlanById(
    @Param('workspaceId') workspaceId: string,
    @Param('id') id: string,
  ) {
    return this.monthlyPlansService.findPlanById(workspaceId, id);
  }

  @Get(':id/summary')
  getPlanSummary(
    @Param('workspaceId') workspaceId: string,
    @Param('id') id: string,
  ) {
    return this.monthlyPlansService.getPlanSummary(workspaceId, id);
  }

  @Patch(':id')
  @RequireWorkspaceRoles(
    WorkspaceRole.OWNER,
    WorkspaceRole.ADMIN,
    WorkspaceRole.EDITOR,
  )
  updatePlan(
    @Param('workspaceId') workspaceId: string,
    @Param('id') id: string,
    @Body() updateDto: UpdateMonthlyPlanDto,
  ) {
    return this.monthlyPlansService.updatePlan(workspaceId, id, updateDto);
  }

  @Delete(':id')
  @RequireWorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  deletePlan(
    @Param('workspaceId') workspaceId: string,
    @Param('id') id: string,
  ) {
    return this.monthlyPlansService.deletePlan(workspaceId, id);
  }

  @Post(':id/copy-from/:sourceId')
  @RequireWorkspaceRoles(
    WorkspaceRole.OWNER,
    WorkspaceRole.ADMIN,
    WorkspaceRole.EDITOR,
  )
  copyFromPlan(
    @Param('workspaceId') workspaceId: string,
    @Param('id') targetPlanId: string,
    @Param('sourceId') sourcePlanId: string,
  ) {
    return this.monthlyPlansService.copyFromPlan(
      workspaceId,
      targetPlanId,
      sourcePlanId,
    );
  }

  @Post(':id/populate-recurring')
  @RequireWorkspaceRoles(
    WorkspaceRole.OWNER,
    WorkspaceRole.ADMIN,
    WorkspaceRole.EDITOR,
  )
  populateFromRecurring(
    @Param('workspaceId') workspaceId: string,
    @Param('id') planId: string,
  ) {
    return this.monthlyPlansService.populateFromRecurring(workspaceId, planId);
  }

  @Post(':id/import-preview')
  @RequireWorkspaceRoles(
    WorkspaceRole.OWNER,
    WorkspaceRole.ADMIN,
    WorkspaceRole.EDITOR,
  )
  getImportPreview(
    @Param('workspaceId') workspaceId: string,
    @Param('id') planId: string,
    @Body() options: ImportPlanDto,
  ) {
    return this.monthlyPlansService.getImportPreview(workspaceId, planId, options);
  }

  @Post(':id/import')
  @RequireWorkspaceRoles(
    WorkspaceRole.OWNER,
    WorkspaceRole.ADMIN,
    WorkspaceRole.EDITOR,
  )
  importPlan(
    @Param('workspaceId') workspaceId: string,
    @Param('id') planId: string,
    @Body() options: ImportPlanDto,
  ) {
    return this.monthlyPlansService.importPlan(workspaceId, planId, options);
  }

  // ==================== Planned Budgets ====================

  @Post(':planId/budgets')
  @RequireWorkspaceRoles(
    WorkspaceRole.OWNER,
    WorkspaceRole.ADMIN,
    WorkspaceRole.EDITOR,
  )
  createBudget(
    @Param('workspaceId') workspaceId: string,
    @Param('planId') planId: string,
    @Body() createDto: CreatePlannedBudgetDto,
  ) {
    return this.monthlyPlansService.createBudget(workspaceId, planId, createDto);
  }

  @Get(':planId/budgets/:budgetId')
  findBudget(
    @Param('workspaceId') workspaceId: string,
    @Param('planId') planId: string,
    @Param('budgetId') budgetId: string,
  ) {
    return this.monthlyPlansService.findBudget(workspaceId, planId, budgetId);
  }

  @Patch(':planId/budgets/:budgetId')
  @RequireWorkspaceRoles(
    WorkspaceRole.OWNER,
    WorkspaceRole.ADMIN,
    WorkspaceRole.EDITOR,
  )
  updateBudget(
    @Param('workspaceId') workspaceId: string,
    @Param('planId') planId: string,
    @Param('budgetId') budgetId: string,
    @Body() updateDto: UpdatePlannedBudgetDto,
  ) {
    return this.monthlyPlansService.updateBudget(
      workspaceId,
      planId,
      budgetId,
      updateDto,
    );
  }

  @Delete(':planId/budgets/:budgetId')
  @RequireWorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  deleteBudget(
    @Param('workspaceId') workspaceId: string,
    @Param('planId') planId: string,
    @Param('budgetId') budgetId: string,
  ) {
    return this.monthlyPlansService.deleteBudget(workspaceId, planId, budgetId);
  }

  // ==================== Budget Line Items ====================

  @Post(':planId/budgets/:budgetId/line-items')
  @RequireWorkspaceRoles(
    WorkspaceRole.OWNER,
    WorkspaceRole.ADMIN,
    WorkspaceRole.EDITOR,
  )
  createLineItem(
    @Param('workspaceId') workspaceId: string,
    @Param('planId') planId: string,
    @Param('budgetId') budgetId: string,
    @Body() createDto: CreateBudgetLineItemDto,
  ) {
    return this.monthlyPlansService.createLineItem(
      workspaceId,
      planId,
      budgetId,
      createDto,
    );
  }

  @Patch(':planId/budgets/:budgetId/line-items/:itemId')
  @RequireWorkspaceRoles(
    WorkspaceRole.OWNER,
    WorkspaceRole.ADMIN,
    WorkspaceRole.EDITOR,
  )
  updateLineItem(
    @Param('workspaceId') workspaceId: string,
    @Param('planId') planId: string,
    @Param('budgetId') budgetId: string,
    @Param('itemId') itemId: string,
    @Body() updateDto: UpdateBudgetLineItemDto,
  ) {
    return this.monthlyPlansService.updateLineItem(
      workspaceId,
      planId,
      budgetId,
      itemId,
      updateDto,
    );
  }

  @Delete(':planId/budgets/:budgetId/line-items/:itemId')
  @RequireWorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  deleteLineItem(
    @Param('workspaceId') workspaceId: string,
    @Param('planId') planId: string,
    @Param('budgetId') budgetId: string,
    @Param('itemId') itemId: string,
  ) {
    return this.monthlyPlansService.deleteLineItem(
      workspaceId,
      planId,
      budgetId,
      itemId,
    );
  }

  // ==================== Planned Incomes ====================

  @Post(':planId/incomes')
  @RequireWorkspaceRoles(
    WorkspaceRole.OWNER,
    WorkspaceRole.ADMIN,
    WorkspaceRole.EDITOR,
  )
  createIncome(
    @Param('workspaceId') workspaceId: string,
    @Param('planId') planId: string,
    @Body() createDto: CreatePlannedIncomeDto,
  ) {
    return this.monthlyPlansService.createIncome(workspaceId, planId, createDto);
  }

  @Patch(':planId/incomes/:incomeId')
  @RequireWorkspaceRoles(
    WorkspaceRole.OWNER,
    WorkspaceRole.ADMIN,
    WorkspaceRole.EDITOR,
  )
  updateIncome(
    @Param('workspaceId') workspaceId: string,
    @Param('planId') planId: string,
    @Param('incomeId') incomeId: string,
    @Body() updateDto: UpdatePlannedIncomeDto,
  ) {
    return this.monthlyPlansService.updateIncome(
      workspaceId,
      planId,
      incomeId,
      updateDto,
    );
  }

  @Delete(':planId/incomes/:incomeId')
  @RequireWorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  deleteIncome(
    @Param('workspaceId') workspaceId: string,
    @Param('planId') planId: string,
    @Param('incomeId') incomeId: string,
  ) {
    return this.monthlyPlansService.deleteIncome(
      workspaceId,
      planId,
      incomeId,
    );
  }
}
