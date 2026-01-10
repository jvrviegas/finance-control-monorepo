import api from './index';
import { Category } from './categories';

export enum BudgetPeriod {
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  YEARLY = 'yearly',
  CUSTOM = 'custom',
}

export interface Budget {
  id: string;
  workspaceId: string;
  categoryId?: string | null;
  category?: Category | null;
  name: string;
  amount: number;
  spent: number;
  period: BudgetPeriod;
  startDate: string;
  endDate?: string | null;
  active: boolean;
  icon?: string;
  color?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBudgetDto {
  name: string;
  amount: number;
  period: BudgetPeriod;
  startDate: string;
  endDate?: string;
  categoryId?: string;
  icon?: string;
  color?: string;
  active?: boolean;
}

export interface UpdateBudgetDto extends Partial<CreateBudgetDto> {}

export interface TransferBudgetDto {
  fromBudgetId: string;
  toBudgetId: string;
  amount: number;
}

export const budgetsApi = {
  /**
   * Get all budgets for a workspace
   */
  getAll: async (workspaceId: string): Promise<Budget[]> => {
    const response = await api.get(`/workspaces/${workspaceId}/budgets`);
    return response.data;
  },

  /**
   * Get a single budget
   */
  getOne: async (workspaceId: string, id: string): Promise<Budget> => {
    const response = await api.get(`/workspaces/${workspaceId}/budgets/${id}`);
    return response.data;
  },

  /**
   * Create a new budget
   */
  create: async (workspaceId: string, data: CreateBudgetDto): Promise<Budget> => {
    const response = await api.post(`/workspaces/${workspaceId}/budgets`, data);
    return response.data;
  },

  /**
   * Update a budget
   */
  update: async (
    workspaceId: string,
    id: string,
    data: UpdateBudgetDto,
  ): Promise<Budget> => {
    const response = await api.patch(`/workspaces/${workspaceId}/budgets/${id}`, data);
    return response.data;
  },

  /**
   * Delete a budget
   */
  delete: async (workspaceId: string, id: string): Promise<void> => {
    await api.delete(`/workspaces/${workspaceId}/budgets/${id}`);
  },

  /**
   * Transfer funds between budgets
   */
  transfer: async (
    workspaceId: string,
    data: TransferBudgetDto,
  ): Promise<{ fromBudget: Budget; toBudget: Budget }> => {
    const response = await api.post(`/workspaces/${workspaceId}/budgets/transfer`, data);
    return response.data;
  },
};
