import api from './index';
import { Category } from './categories';
import { BankAccount } from './bankAccounts';

export enum RecurringFrequency {
  WEEKLY = 'weekly',
  BIWEEKLY = 'biweekly',
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  YEARLY = 'yearly',
}

export enum RecurringTransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
}

export interface RecurringTransaction {
  id: string;
  workspaceId: string;
  name: string;
  description: string | null;
  amount: number;
  type: RecurringTransactionType;
  categoryId: string | null;
  category: Category | null;
  defaultAccountId: string | null;
  defaultAccount: BankAccount | null;
  frequency: RecurringFrequency;
  dayOfMonth: number | null;
  dayOfWeek: number | null;
  startDate: string;
  endDate: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRecurringTransactionDto {
  name: string;
  description?: string;
  amount: number;
  type: RecurringTransactionType;
  categoryId?: string;
  defaultAccountId?: string;
  frequency: RecurringFrequency;
  dayOfMonth?: number;
  dayOfWeek?: number;
  startDate: string;
  endDate?: string;
  active?: boolean;
}

export interface UpdateRecurringTransactionDto {
  name?: string;
  description?: string | null;
  amount?: number;
  type?: RecurringTransactionType;
  categoryId?: string | null;
  defaultAccountId?: string | null;
  frequency?: RecurringFrequency;
  dayOfMonth?: number | null;
  dayOfWeek?: number | null;
  startDate?: string;
  endDate?: string | null;
  active?: boolean;
}

export const recurringTransactionsApi = {
  getAll: async (
    workspaceId: string,
    type?: RecurringTransactionType,
    activeOnly?: boolean,
  ): Promise<RecurringTransaction[]> => {
    const params: Record<string, string> = {};
    if (type) params.type = type;
    if (activeOnly) params.activeOnly = 'true';

    const response = await api.get(
      `/workspaces/${workspaceId}/recurring-transactions`,
      { params },
    );
    return response.data;
  },

  getOne: async (
    workspaceId: string,
    id: string,
  ): Promise<RecurringTransaction> => {
    const response = await api.get(
      `/workspaces/${workspaceId}/recurring-transactions/${id}`,
    );
    return response.data;
  },

  create: async (
    workspaceId: string,
    data: CreateRecurringTransactionDto,
  ): Promise<RecurringTransaction> => {
    const response = await api.post(
      `/workspaces/${workspaceId}/recurring-transactions`,
      data,
    );
    return response.data;
  },

  update: async (
    workspaceId: string,
    id: string,
    data: UpdateRecurringTransactionDto,
  ): Promise<RecurringTransaction> => {
    const response = await api.patch(
      `/workspaces/${workspaceId}/recurring-transactions/${id}`,
      data,
    );
    return response.data;
  },

  toggleActive: async (
    workspaceId: string,
    id: string,
  ): Promise<RecurringTransaction> => {
    const response = await api.patch(
      `/workspaces/${workspaceId}/recurring-transactions/${id}/toggle`,
    );
    return response.data;
  },

  delete: async (workspaceId: string, id: string): Promise<void> => {
    await api.delete(`/workspaces/${workspaceId}/recurring-transactions/${id}`);
  },
};
