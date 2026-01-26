import api from './index';
import { Category } from './categories';
import { RecurringTransaction } from './recurringTransactions';

export enum MonthlyPlanStatus {
  DRAFT = 'draft',
  FINALIZED = 'finalized',
  IMPORTED = 'imported',
}

export interface BudgetLineItem {
  id: string;
  plannedBudgetId: string;
  name: string;
  amount: number;
  recurringTransactionId: string | null;
  recurringTransaction: RecurringTransaction | null;
  notes: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface PlannedBudget {
  id: string;
  monthlyPlanId: string;
  categoryId: string | null;
  category: Category | null;
  name: string;
  amount: number;
  icon: string | null;
  color: string | null;
  sortOrder: number;
  weeklyBreakdown: boolean;
  weeksInMonth: number;
  lineItems: BudgetLineItem[];
  createdAt: string;
  updatedAt: string;
}

export interface PlannedIncome {
  id: string;
  monthlyPlanId: string;
  name: string;
  amount: number;
  recurringTransactionId: string | null;
  recurringTransaction: RecurringTransaction | null;
  expectedDayOfMonth: number | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface MonthlyPlan {
  id: string;
  workspaceId: string;
  year: number;
  month: number;
  status: MonthlyPlanStatus;
  importedAt: string | null;
  notes: string | null;
  plannedBudgets: PlannedBudget[];
  plannedIncomes: PlannedIncome[];
  createdAt: string;
  updatedAt: string;
}

export interface PlanSummary {
  totalIncome: number;
  totalBudgeted: number;
  leftover: number;
  budgetedPercentage: number;
  status: MonthlyPlanStatus;
}

export interface CreateMonthlyPlanDto {
  year: number;
  month: number;
  notes?: string;
}

export interface UpdateMonthlyPlanDto {
  status?: MonthlyPlanStatus;
  notes?: string;
}

export interface CreatePlannedBudgetDto {
  name: string;
  amount: number;
  categoryId?: string;
  icon?: string;
  color?: string;
  sortOrder?: number;
  weeklyBreakdown?: boolean;
  weeksInMonth?: number;
}

export interface UpdatePlannedBudgetDto {
  name?: string;
  amount?: number;
  categoryId?: string | null;
  icon?: string | null;
  color?: string | null;
  sortOrder?: number;
  weeklyBreakdown?: boolean;
  weeksInMonth?: number;
}

export interface CreateBudgetLineItemDto {
  name: string;
  amount: number;
  recurringTransactionId?: string;
  notes?: string;
  sortOrder?: number;
}

export interface UpdateBudgetLineItemDto {
  name?: string;
  amount?: number;
  recurringTransactionId?: string | null;
  notes?: string | null;
  sortOrder?: number;
}

export interface CreatePlannedIncomeDto {
  name: string;
  amount: number;
  recurringTransactionId?: string;
  expectedDayOfMonth?: number;
  sortOrder?: number;
}

export interface UpdatePlannedIncomeDto {
  name?: string;
  amount?: number;
  recurringTransactionId?: string | null;
  expectedDayOfMonth?: number | null;
  sortOrder?: number;
}

export interface ImportPlanOptions {
  createSubBudgets?: boolean;
  createPendingTransactions?: boolean;
  defaultAccountId?: string;
}

export interface ImportPreview {
  budgetsToCreate: number;
  subBudgetsToCreate: number;
  transactionsToCreate: number;
  totalBudgetAmount: number;
  totalIncomeAmount: number;
}

export const monthlyPlansApi = {
  // Monthly Plans
  getAll: async (workspaceId: string): Promise<MonthlyPlan[]> => {
    const response = await api.get(`/workspaces/${workspaceId}/monthly-plans`);
    return response.data;
  },

  getByMonth: async (
    workspaceId: string,
    year: number,
    month: number,
  ): Promise<MonthlyPlan> => {
    const response = await api.get(
      `/workspaces/${workspaceId}/monthly-plans/${year}/${month}`,
    );
    return response.data;
  },

  getById: async (workspaceId: string, id: string): Promise<MonthlyPlan> => {
    const response = await api.get(
      `/workspaces/${workspaceId}/monthly-plans/${id}`,
    );
    return response.data;
  },

  getSummary: async (workspaceId: string, id: string): Promise<PlanSummary> => {
    const response = await api.get(
      `/workspaces/${workspaceId}/monthly-plans/${id}/summary`,
    );
    return response.data;
  },

  create: async (
    workspaceId: string,
    data: CreateMonthlyPlanDto,
  ): Promise<MonthlyPlan> => {
    const response = await api.post(
      `/workspaces/${workspaceId}/monthly-plans`,
      data,
    );
    return response.data;
  },

  update: async (
    workspaceId: string,
    id: string,
    data: UpdateMonthlyPlanDto,
  ): Promise<MonthlyPlan> => {
    const response = await api.patch(
      `/workspaces/${workspaceId}/monthly-plans/${id}`,
      data,
    );
    return response.data;
  },

  delete: async (workspaceId: string, id: string): Promise<void> => {
    await api.delete(`/workspaces/${workspaceId}/monthly-plans/${id}`);
  },

  copyFrom: async (
    workspaceId: string,
    targetPlanId: string,
    sourcePlanId: string,
  ): Promise<MonthlyPlan> => {
    const response = await api.post(
      `/workspaces/${workspaceId}/monthly-plans/${targetPlanId}/copy-from/${sourcePlanId}`,
    );
    return response.data;
  },

  populateFromRecurring: async (
    workspaceId: string,
    planId: string,
  ): Promise<MonthlyPlan> => {
    const response = await api.post(
      `/workspaces/${workspaceId}/monthly-plans/${planId}/populate-recurring`,
    );
    return response.data;
  },

  // Planned Budgets
  createBudget: async (
    workspaceId: string,
    planId: string,
    data: CreatePlannedBudgetDto,
  ): Promise<PlannedBudget> => {
    const response = await api.post(
      `/workspaces/${workspaceId}/monthly-plans/${planId}/budgets`,
      data,
    );
    return response.data;
  },

  updateBudget: async (
    workspaceId: string,
    planId: string,
    budgetId: string,
    data: UpdatePlannedBudgetDto,
  ): Promise<PlannedBudget> => {
    const response = await api.patch(
      `/workspaces/${workspaceId}/monthly-plans/${planId}/budgets/${budgetId}`,
      data,
    );
    return response.data;
  },

  deleteBudget: async (
    workspaceId: string,
    planId: string,
    budgetId: string,
  ): Promise<void> => {
    await api.delete(
      `/workspaces/${workspaceId}/monthly-plans/${planId}/budgets/${budgetId}`,
    );
  },

  // Budget Line Items
  createLineItem: async (
    workspaceId: string,
    planId: string,
    budgetId: string,
    data: CreateBudgetLineItemDto,
  ): Promise<BudgetLineItem> => {
    const response = await api.post(
      `/workspaces/${workspaceId}/monthly-plans/${planId}/budgets/${budgetId}/line-items`,
      data,
    );
    return response.data;
  },

  updateLineItem: async (
    workspaceId: string,
    planId: string,
    budgetId: string,
    itemId: string,
    data: UpdateBudgetLineItemDto,
  ): Promise<BudgetLineItem> => {
    const response = await api.patch(
      `/workspaces/${workspaceId}/monthly-plans/${planId}/budgets/${budgetId}/line-items/${itemId}`,
      data,
    );
    return response.data;
  },

  deleteLineItem: async (
    workspaceId: string,
    planId: string,
    budgetId: string,
    itemId: string,
  ): Promise<void> => {
    await api.delete(
      `/workspaces/${workspaceId}/monthly-plans/${planId}/budgets/${budgetId}/line-items/${itemId}`,
    );
  },

  // Planned Incomes
  createIncome: async (
    workspaceId: string,
    planId: string,
    data: CreatePlannedIncomeDto,
  ): Promise<PlannedIncome> => {
    const response = await api.post(
      `/workspaces/${workspaceId}/monthly-plans/${planId}/incomes`,
      data,
    );
    return response.data;
  },

  updateIncome: async (
    workspaceId: string,
    planId: string,
    incomeId: string,
    data: UpdatePlannedIncomeDto,
  ): Promise<PlannedIncome> => {
    const response = await api.patch(
      `/workspaces/${workspaceId}/monthly-plans/${planId}/incomes/${incomeId}`,
      data,
    );
    return response.data;
  },

  deleteIncome: async (
    workspaceId: string,
    planId: string,
    incomeId: string,
  ): Promise<void> => {
    await api.delete(
      `/workspaces/${workspaceId}/monthly-plans/${planId}/incomes/${incomeId}`,
    );
  },

  // Import
  getImportPreview: async (
    workspaceId: string,
    planId: string,
    options: ImportPlanOptions,
  ): Promise<ImportPreview> => {
    const response = await api.post(
      `/workspaces/${workspaceId}/monthly-plans/${planId}/import-preview`,
      options,
    );
    return response.data;
  },

  importPlan: async (
    workspaceId: string,
    planId: string,
    options: ImportPlanOptions,
  ): Promise<MonthlyPlan> => {
    const response = await api.post(
      `/workspaces/${workspaceId}/monthly-plans/${planId}/import`,
      options,
    );
    return response.data;
  },
};
