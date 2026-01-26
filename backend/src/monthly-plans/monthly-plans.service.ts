import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  MonthlyPlan,
  MonthlyPlanStatus,
} from './entities/monthly-plan.entity';
import { PlannedBudget } from './entities/planned-budget.entity';
import { BudgetLineItem } from './entities/budget-line-item.entity';
import { PlannedIncome } from './entities/planned-income.entity';
import { CreateMonthlyPlanDto } from './dto/create-monthly-plan.dto';
import { UpdateMonthlyPlanDto } from './dto/update-monthly-plan.dto';
import { CreatePlannedBudgetDto } from './dto/create-planned-budget.dto';
import { UpdatePlannedBudgetDto } from './dto/update-planned-budget.dto';
import { CreateBudgetLineItemDto } from './dto/create-budget-line-item.dto';
import { UpdateBudgetLineItemDto } from './dto/update-budget-line-item.dto';
import { CreatePlannedIncomeDto } from './dto/create-planned-income.dto';
import { UpdatePlannedIncomeDto } from './dto/update-planned-income.dto';
import { WorkspaceGateway } from '../websocket/websocket.gateway';
import { RecurringTransactionsService } from '../recurring-transactions/recurring-transactions.service';
import { RecurringTransactionType } from '../recurring-transactions/entities/recurring-transaction.entity';
import { ImportPlanDto, ImportPreview } from './dto/import-plan.dto';
import { Budget, BudgetPeriod } from '../budgets/entities/budget.entity';
import { Transaction, TransactionType, TransactionStatus } from '../transactions/entities/transaction.entity';

@Injectable()
export class MonthlyPlansService {
  constructor(
    @InjectRepository(MonthlyPlan)
    private readonly monthlyPlanRepository: Repository<MonthlyPlan>,
    @InjectRepository(PlannedBudget)
    private readonly plannedBudgetRepository: Repository<PlannedBudget>,
    @InjectRepository(BudgetLineItem)
    private readonly budgetLineItemRepository: Repository<BudgetLineItem>,
    @InjectRepository(PlannedIncome)
    private readonly plannedIncomeRepository: Repository<PlannedIncome>,
    @InjectRepository(Budget)
    private readonly budgetRepository: Repository<Budget>,
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
    private readonly workspaceGateway: WorkspaceGateway,
    private readonly recurringTransactionsService: RecurringTransactionsService,
  ) {}

  // ==================== Monthly Plans ====================

  async createPlan(
    workspaceId: string,
    createDto: CreateMonthlyPlanDto,
  ): Promise<MonthlyPlan> {
    // Check if plan already exists for this month
    const existing = await this.monthlyPlanRepository.findOne({
      where: { workspaceId, year: createDto.year, month: createDto.month },
    });

    if (existing) {
      throw new ConflictException(
        `A plan for ${createDto.year}-${createDto.month} already exists`,
      );
    }

    const plan = this.monthlyPlanRepository.create({
      ...createDto,
      workspaceId,
    });

    const saved = await this.monthlyPlanRepository.save(plan);
    const withRelations = await this.findPlanById(workspaceId, saved.id);

    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'monthly_plan',
      'created',
      withRelations,
    );

    return withRelations;
  }

  async findAllPlans(workspaceId: string): Promise<MonthlyPlan[]> {
    return this.monthlyPlanRepository.find({
      where: { workspaceId },
      relations: ['plannedBudgets', 'plannedIncomes'],
      order: { year: 'DESC', month: 'DESC' },
    });
  }

  async findPlanByMonth(
    workspaceId: string,
    year: number,
    month: number,
  ): Promise<MonthlyPlan> {
    const plan = await this.monthlyPlanRepository.findOne({
      where: { workspaceId, year, month },
      relations: [
        'plannedBudgets',
        'plannedBudgets.lineItems',
        'plannedBudgets.category',
        'plannedIncomes',
        'plannedIncomes.recurringTransaction',
      ],
    });

    if (!plan) {
      throw new NotFoundException(`Plan for ${year}-${month} not found`);
    }

    return plan;
  }

  async findPlanById(workspaceId: string, id: string): Promise<MonthlyPlan> {
    const plan = await this.monthlyPlanRepository.findOne({
      where: { id, workspaceId },
      relations: [
        'plannedBudgets',
        'plannedBudgets.lineItems',
        'plannedBudgets.category',
        'plannedIncomes',
        'plannedIncomes.recurringTransaction',
      ],
    });

    if (!plan) {
      throw new NotFoundException('Monthly plan not found');
    }

    return plan;
  }

  async updatePlan(
    workspaceId: string,
    id: string,
    updateDto: UpdateMonthlyPlanDto,
  ): Promise<MonthlyPlan> {
    const plan = await this.findPlanById(workspaceId, id);

    if (plan.status === MonthlyPlanStatus.IMPORTED && updateDto.status !== MonthlyPlanStatus.IMPORTED) {
      throw new BadRequestException('Cannot change status of an imported plan');
    }

    Object.assign(plan, updateDto);
    await this.monthlyPlanRepository.save(plan);

    const updated = await this.findPlanById(workspaceId, id);

    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'monthly_plan',
      'updated',
      updated,
    );

    return updated;
  }

  async deletePlan(workspaceId: string, id: string): Promise<void> {
    const plan = await this.findPlanById(workspaceId, id);

    if (plan.status === MonthlyPlanStatus.IMPORTED) {
      throw new BadRequestException('Cannot delete an imported plan');
    }

    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'monthly_plan',
      'deleted',
      { id: plan.id },
    );

    await this.monthlyPlanRepository.remove(plan);
  }

  async copyFromPlan(
    workspaceId: string,
    targetPlanId: string,
    sourcePlanId: string,
  ): Promise<MonthlyPlan> {
    const targetPlan = await this.findPlanById(workspaceId, targetPlanId);
    const sourcePlan = await this.findPlanById(workspaceId, sourcePlanId);

    if (targetPlan.status !== MonthlyPlanStatus.DRAFT) {
      throw new BadRequestException('Can only copy to a draft plan');
    }

    // Delete existing budgets and incomes in target plan
    await this.plannedBudgetRepository.delete({ monthlyPlanId: targetPlanId });
    await this.plannedIncomeRepository.delete({ monthlyPlanId: targetPlanId });

    // Copy budgets with line items
    for (const sourceBudget of sourcePlan.plannedBudgets) {
      const newBudget = this.plannedBudgetRepository.create({
        monthlyPlanId: targetPlanId,
        name: sourceBudget.name,
        amount: sourceBudget.amount,
        categoryId: sourceBudget.categoryId,
        icon: sourceBudget.icon,
        color: sourceBudget.color,
        sortOrder: sourceBudget.sortOrder,
        weeklyBreakdown: sourceBudget.weeklyBreakdown,
        weeksInMonth: sourceBudget.weeksInMonth,
      });

      const savedBudget = await this.plannedBudgetRepository.save(newBudget);

      // Copy line items
      for (const sourceItem of sourceBudget.lineItems || []) {
        const newItem = this.budgetLineItemRepository.create({
          plannedBudgetId: savedBudget.id,
          name: sourceItem.name,
          amount: sourceItem.amount,
          recurringTransactionId: sourceItem.recurringTransactionId,
          notes: sourceItem.notes,
          sortOrder: sourceItem.sortOrder,
        });
        await this.budgetLineItemRepository.save(newItem);
      }
    }

    // Copy incomes
    for (const sourceIncome of sourcePlan.plannedIncomes) {
      const newIncome = this.plannedIncomeRepository.create({
        monthlyPlanId: targetPlanId,
        name: sourceIncome.name,
        amount: sourceIncome.amount,
        recurringTransactionId: sourceIncome.recurringTransactionId,
        expectedDayOfMonth: sourceIncome.expectedDayOfMonth,
        sortOrder: sourceIncome.sortOrder,
      });
      await this.plannedIncomeRepository.save(newIncome);
    }

    const updated = await this.findPlanById(workspaceId, targetPlanId);

    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'monthly_plan',
      'updated',
      updated,
    );

    return updated;
  }

  async populateFromRecurring(
    workspaceId: string,
    planId: string,
  ): Promise<MonthlyPlan> {
    const plan = await this.findPlanById(workspaceId, planId);

    if (plan.status !== MonthlyPlanStatus.DRAFT) {
      throw new BadRequestException('Can only populate a draft plan');
    }

    const recurringTransactions =
      await this.recurringTransactionsService.findActive(workspaceId);

    // Group by type
    const incomes = recurringTransactions.filter(
      (r) => r.type === RecurringTransactionType.INCOME,
    );
    const expenses = recurringTransactions.filter(
      (r) => r.type === RecurringTransactionType.EXPENSE,
    );

    // Add incomes
    for (const recurring of incomes) {
      const existingIncome = plan.plannedIncomes?.find(
        (i) => i.recurringTransactionId === recurring.id,
      );
      if (!existingIncome) {
        const income = this.plannedIncomeRepository.create({
          monthlyPlanId: planId,
          name: recurring.name,
          amount: recurring.amount,
          recurringTransactionId: recurring.id,
          expectedDayOfMonth: recurring.dayOfMonth,
          sortOrder: plan.plannedIncomes?.length || 0,
        });
        await this.plannedIncomeRepository.save(income);
      }
    }

    // Group expenses by category for budgets
    const expensesByCategory = new Map<string | null, typeof expenses>();
    for (const expense of expenses) {
      const key = expense.categoryId;
      if (!expensesByCategory.has(key)) {
        expensesByCategory.set(key, []);
      }
      expensesByCategory.get(key)!.push(expense);
    }

    // Create/update budgets for each category
    for (const [categoryId, categoryExpenses] of expensesByCategory) {
      let budget = plan.plannedBudgets?.find(
        (b) => b.categoryId === categoryId,
      );

      if (!budget) {
        const firstExpense = categoryExpenses[0];
        budget = this.plannedBudgetRepository.create({
          monthlyPlanId: planId,
          name: firstExpense.category?.name || 'Uncategorized',
          amount: 0,
          categoryId: categoryId,
          color: firstExpense.category?.color,
          sortOrder: plan.plannedBudgets?.length || 0,
        });
        budget = await this.plannedBudgetRepository.save(budget);
      }

      // Add line items for each recurring expense
      for (const expense of categoryExpenses) {
        const existingItem = budget.lineItems?.find(
          (i) => i.recurringTransactionId === expense.id,
        );
        if (!existingItem) {
          const item = this.budgetLineItemRepository.create({
            plannedBudgetId: budget.id,
            name: expense.name,
            amount: expense.amount,
            recurringTransactionId: expense.id,
            sortOrder: budget.lineItems?.length || 0,
          });
          await this.budgetLineItemRepository.save(item);
        }
      }

      // Update budget total
      const items = await this.budgetLineItemRepository.find({
        where: { plannedBudgetId: budget.id },
      });
      budget.amount = items.reduce((sum, i) => sum + Number(i.amount), 0);
      await this.plannedBudgetRepository.save(budget);
    }

    const updated = await this.findPlanById(workspaceId, planId);

    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'monthly_plan',
      'updated',
      updated,
    );

    return updated;
  }

  // ==================== Planned Budgets ====================

  async createBudget(
    workspaceId: string,
    planId: string,
    createDto: CreatePlannedBudgetDto,
  ): Promise<PlannedBudget> {
    const plan = await this.findPlanById(workspaceId, planId);

    if (plan.status !== MonthlyPlanStatus.DRAFT) {
      throw new BadRequestException('Can only modify a draft plan');
    }

    const budget = this.plannedBudgetRepository.create({
      ...createDto,
      monthlyPlanId: planId,
    });

    const saved = await this.plannedBudgetRepository.save(budget);

    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'planned_budget',
      'created',
      saved,
    );

    return saved;
  }

  async findBudget(
    workspaceId: string,
    planId: string,
    budgetId: string,
  ): Promise<PlannedBudget> {
    await this.findPlanById(workspaceId, planId);

    const budget = await this.plannedBudgetRepository.findOne({
      where: { id: budgetId, monthlyPlanId: planId },
      relations: ['lineItems', 'category'],
    });

    if (!budget) {
      throw new NotFoundException('Planned budget not found');
    }

    return budget;
  }

  async updateBudget(
    workspaceId: string,
    planId: string,
    budgetId: string,
    updateDto: UpdatePlannedBudgetDto,
  ): Promise<PlannedBudget> {
    const plan = await this.findPlanById(workspaceId, planId);

    if (plan.status !== MonthlyPlanStatus.DRAFT) {
      throw new BadRequestException('Can only modify a draft plan');
    }

    const budget = await this.findBudget(workspaceId, planId, budgetId);
    Object.assign(budget, updateDto);
    const saved = await this.plannedBudgetRepository.save(budget);

    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'planned_budget',
      'updated',
      saved,
    );

    return saved;
  }

  async deleteBudget(
    workspaceId: string,
    planId: string,
    budgetId: string,
  ): Promise<void> {
    const plan = await this.findPlanById(workspaceId, planId);

    if (plan.status !== MonthlyPlanStatus.DRAFT) {
      throw new BadRequestException('Can only modify a draft plan');
    }

    const budget = await this.findBudget(workspaceId, planId, budgetId);

    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'planned_budget',
      'deleted',
      { id: budget.id },
    );

    await this.plannedBudgetRepository.remove(budget);
  }

  // ==================== Budget Line Items ====================

  async createLineItem(
    workspaceId: string,
    planId: string,
    budgetId: string,
    createDto: CreateBudgetLineItemDto,
  ): Promise<BudgetLineItem> {
    const plan = await this.findPlanById(workspaceId, planId);

    if (plan.status !== MonthlyPlanStatus.DRAFT) {
      throw new BadRequestException('Can only modify a draft plan');
    }

    await this.findBudget(workspaceId, planId, budgetId);

    const item = this.budgetLineItemRepository.create({
      ...createDto,
      plannedBudgetId: budgetId,
    });

    const saved = await this.budgetLineItemRepository.save(item);

    // Update parent budget amount
    await this.recalculateBudgetAmount(budgetId);

    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'budget_line_item',
      'created',
      saved,
    );

    return saved;
  }

  async updateLineItem(
    workspaceId: string,
    planId: string,
    budgetId: string,
    itemId: string,
    updateDto: UpdateBudgetLineItemDto,
  ): Promise<BudgetLineItem> {
    const plan = await this.findPlanById(workspaceId, planId);

    if (plan.status !== MonthlyPlanStatus.DRAFT) {
      throw new BadRequestException('Can only modify a draft plan');
    }

    await this.findBudget(workspaceId, planId, budgetId);

    const item = await this.budgetLineItemRepository.findOne({
      where: { id: itemId, plannedBudgetId: budgetId },
    });

    if (!item) {
      throw new NotFoundException('Budget line item not found');
    }

    Object.assign(item, updateDto);
    const saved = await this.budgetLineItemRepository.save(item);

    // Update parent budget amount
    await this.recalculateBudgetAmount(budgetId);

    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'budget_line_item',
      'updated',
      saved,
    );

    return saved;
  }

  async deleteLineItem(
    workspaceId: string,
    planId: string,
    budgetId: string,
    itemId: string,
  ): Promise<void> {
    const plan = await this.findPlanById(workspaceId, planId);

    if (plan.status !== MonthlyPlanStatus.DRAFT) {
      throw new BadRequestException('Can only modify a draft plan');
    }

    await this.findBudget(workspaceId, planId, budgetId);

    const item = await this.budgetLineItemRepository.findOne({
      where: { id: itemId, plannedBudgetId: budgetId },
    });

    if (!item) {
      throw new NotFoundException('Budget line item not found');
    }

    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'budget_line_item',
      'deleted',
      { id: item.id },
    );

    await this.budgetLineItemRepository.remove(item);

    // Update parent budget amount
    await this.recalculateBudgetAmount(budgetId);
  }

  private async recalculateBudgetAmount(budgetId: string): Promise<void> {
    const items = await this.budgetLineItemRepository.find({
      where: { plannedBudgetId: budgetId },
    });

    const total = items.reduce((sum, i) => sum + Number(i.amount), 0);

    await this.plannedBudgetRepository.update(budgetId, { amount: total });
  }

  // ==================== Planned Incomes ====================

  async createIncome(
    workspaceId: string,
    planId: string,
    createDto: CreatePlannedIncomeDto,
  ): Promise<PlannedIncome> {
    const plan = await this.findPlanById(workspaceId, planId);

    if (plan.status !== MonthlyPlanStatus.DRAFT) {
      throw new BadRequestException('Can only modify a draft plan');
    }

    const income = this.plannedIncomeRepository.create({
      ...createDto,
      monthlyPlanId: planId,
    });

    const saved = await this.plannedIncomeRepository.save(income);

    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'planned_income',
      'created',
      saved,
    );

    return saved;
  }

  async updateIncome(
    workspaceId: string,
    planId: string,
    incomeId: string,
    updateDto: UpdatePlannedIncomeDto,
  ): Promise<PlannedIncome> {
    const plan = await this.findPlanById(workspaceId, planId);

    if (plan.status !== MonthlyPlanStatus.DRAFT) {
      throw new BadRequestException('Can only modify a draft plan');
    }

    const income = await this.plannedIncomeRepository.findOne({
      where: { id: incomeId, monthlyPlanId: planId },
    });

    if (!income) {
      throw new NotFoundException('Planned income not found');
    }

    Object.assign(income, updateDto);
    const saved = await this.plannedIncomeRepository.save(income);

    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'planned_income',
      'updated',
      saved,
    );

    return saved;
  }

  async deleteIncome(
    workspaceId: string,
    planId: string,
    incomeId: string,
  ): Promise<void> {
    const plan = await this.findPlanById(workspaceId, planId);

    if (plan.status !== MonthlyPlanStatus.DRAFT) {
      throw new BadRequestException('Can only modify a draft plan');
    }

    const income = await this.plannedIncomeRepository.findOne({
      where: { id: incomeId, monthlyPlanId: planId },
    });

    if (!income) {
      throw new NotFoundException('Planned income not found');
    }

    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'planned_income',
      'deleted',
      { id: income.id },
    );

    await this.plannedIncomeRepository.remove(income);
  }

  // ==================== Summary Calculations ====================

  async getPlanSummary(workspaceId: string, planId: string) {
    const plan = await this.findPlanById(workspaceId, planId);

    const totalIncome = plan.plannedIncomes?.reduce(
      (sum, i) => sum + Number(i.amount),
      0,
    ) || 0;

    const totalBudgeted = plan.plannedBudgets?.reduce(
      (sum, b) => sum + Number(b.amount),
      0,
    ) || 0;

    const leftover = totalIncome - totalBudgeted;
    const budgetedPercentage = totalIncome > 0
      ? Math.round((totalBudgeted / totalIncome) * 100)
      : 0;

    return {
      totalIncome,
      totalBudgeted,
      leftover,
      budgetedPercentage,
      status: plan.status,
    };
  }

  // ==================== Import Functionality ====================

  async getImportPreview(
    workspaceId: string,
    planId: string,
    options: ImportPlanDto,
  ): Promise<ImportPreview> {
    const plan = await this.findPlanById(workspaceId, planId);

    const budgetsToCreate = plan.plannedBudgets?.length || 0;

    let subBudgetsToCreate = 0;
    if (options.createSubBudgets) {
      for (const budget of plan.plannedBudgets || []) {
        subBudgetsToCreate += budget.lineItems?.length || 0;
      }
    }

    let transactionsToCreate = 0;
    if (options.createPendingTransactions) {
      // Count line items with recurring transactions
      for (const budget of plan.plannedBudgets || []) {
        for (const item of budget.lineItems || []) {
          if (item.recurringTransactionId) {
            transactionsToCreate++;
          }
        }
      }
      // Count planned incomes with recurring transactions
      for (const income of plan.plannedIncomes || []) {
        if (income.recurringTransactionId) {
          transactionsToCreate++;
        }
      }
    }

    const totalBudgetAmount = plan.plannedBudgets?.reduce(
      (sum, b) => sum + Number(b.amount),
      0,
    ) || 0;

    const totalIncomeAmount = plan.plannedIncomes?.reduce(
      (sum, i) => sum + Number(i.amount),
      0,
    ) || 0;

    return {
      budgetsToCreate,
      subBudgetsToCreate,
      transactionsToCreate,
      totalBudgetAmount,
      totalIncomeAmount,
    };
  }

  async importPlan(
    workspaceId: string,
    planId: string,
    options: ImportPlanDto,
  ): Promise<MonthlyPlan> {
    const plan = await this.findPlanById(workspaceId, planId);

    if (plan.status === MonthlyPlanStatus.IMPORTED) {
      throw new BadRequestException('Plan has already been imported');
    }

    // Calculate start and end dates for the month
    const startDate = new Date(plan.year, plan.month - 1, 1);
    const endDate = new Date(plan.year, plan.month, 0); // Last day of month

    // Create budgets
    for (const plannedBudget of plan.plannedBudgets || []) {
      const budget = this.budgetRepository.create({
        workspaceId,
        name: plannedBudget.name,
        amount: plannedBudget.amount,
        spent: 0,
        period: BudgetPeriod.MONTHLY,
        startDate,
        endDate,
        active: true,
        icon: plannedBudget.icon,
        color: plannedBudget.color,
        categoryId: plannedBudget.categoryId,
        sourcePlannedBudgetId: plannedBudget.id,
        weeklyAmount: plannedBudget.weeklyBreakdown
          ? Number(plannedBudget.amount) / plannedBudget.weeksInMonth
          : null,
        weeksInPeriod: plannedBudget.weeklyBreakdown
          ? plannedBudget.weeksInMonth
          : null,
      });

      const savedBudget = await this.budgetRepository.save(budget);

      this.workspaceGateway.emitResourceUpdate(
        workspaceId,
        'budget',
        'created',
        savedBudget,
      );

      // Create sub-budgets from line items if requested
      if (options.createSubBudgets && plannedBudget.lineItems?.length) {
        for (const item of plannedBudget.lineItems) {
          const subBudget = this.budgetRepository.create({
            workspaceId,
            name: item.name,
            amount: item.amount,
            spent: 0,
            period: BudgetPeriod.MONTHLY,
            startDate,
            endDate,
            active: true,
            color: plannedBudget.color,
            categoryId: plannedBudget.categoryId,
            parentBudgetId: savedBudget.id,
          });

          const savedSubBudget = await this.budgetRepository.save(subBudget);

          this.workspaceGateway.emitResourceUpdate(
            workspaceId,
            'budget',
            'created',
            savedSubBudget,
          );
        }
      }

      // Create pending transactions from line items if requested
      if (options.createPendingTransactions && options.defaultAccountId) {
        for (const item of plannedBudget.lineItems || []) {
          if (item.recurringTransactionId) {
            const recurring = await this.recurringTransactionsService.findOne(
              workspaceId,
              item.recurringTransactionId,
            );

            const transactionDate = new Date(plan.year, plan.month - 1, recurring.dayOfMonth || 1);

            const transaction = this.transactionRepository.create({
              workspaceId,
              accountId: recurring.defaultAccountId || options.defaultAccountId,
              description: item.name,
              amount: item.amount,
              type: TransactionType.EXPENSE,
              date: transactionDate,
              status: TransactionStatus.PENDING,
              categoryId: recurring.categoryId,
              budgetId: savedBudget.id,
              recurringTransactionId: item.recurringTransactionId,
              isAutoGenerated: true,
            });

            const savedTransaction = await this.transactionRepository.save(transaction);

            this.workspaceGateway.emitResourceUpdate(
              workspaceId,
              'transaction',
              'created',
              savedTransaction,
            );
          }
        }
      }
    }

    // Create pending transactions for planned incomes if requested
    if (options.createPendingTransactions && options.defaultAccountId) {
      for (const income of plan.plannedIncomes || []) {
        if (income.recurringTransactionId) {
          const transactionDate = new Date(
            plan.year,
            plan.month - 1,
            income.expectedDayOfMonth || 1,
          );

          const transaction = this.transactionRepository.create({
            workspaceId,
            accountId: options.defaultAccountId,
            description: income.name,
            amount: income.amount,
            type: TransactionType.INCOME,
            date: transactionDate,
            status: TransactionStatus.PENDING,
            recurringTransactionId: income.recurringTransactionId,
            isAutoGenerated: true,
          });

          const savedTransaction = await this.transactionRepository.save(transaction);

          this.workspaceGateway.emitResourceUpdate(
            workspaceId,
            'transaction',
            'created',
            savedTransaction,
          );
        }
      }
    }

    // Update plan status
    plan.status = MonthlyPlanStatus.IMPORTED;
    plan.importedAt = new Date();
    await this.monthlyPlanRepository.save(plan);

    const updated = await this.findPlanById(workspaceId, planId);

    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'monthly_plan',
      'updated',
      updated,
    );

    return updated;
  }
}
