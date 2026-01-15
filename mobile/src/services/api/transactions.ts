import api from './index';
import { Category } from './categories';
import { BankAccount } from './bankAccounts';
import { Budget } from './budgets';
import { PaginatedResponse, PaginationParams } from './types';

export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
  TRANSFER = 'transfer',
}

export enum TransactionStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  CLEARED = 'cleared',
}

export interface Transaction {
  id: string;
  workspaceId: string;
  accountId: string;
  account?: BankAccount;
  categoryId?: string | null;
  category?: Category | null;
  budgetId?: string | null;
  budget?: Budget | null;
  description: string;
  amount: number;
  type: TransactionType;
  date: string;
  payee?: string;
  notes?: string;
  status: TransactionStatus;
  toAccountId?: string | null;
  toAccount?: BankAccount | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTransactionDto {
  description: string;
  amount: number;
  type: TransactionType;
  date: string;
  accountId: string;
  categoryId?: string;
  budgetId?: string;
  payee?: string;
  notes?: string;
  status?: TransactionStatus;
  toAccountId?: string;
}

export interface UpdateTransactionDto extends Partial<CreateTransactionDto> {}

export const transactionsApi = {
  /**
   * Get all transactions for a workspace (paginated)
   */
  getAll: async (
    workspaceId: string,
    params?: PaginationParams,
  ): Promise<PaginatedResponse<Transaction>> => {
    const response = await api.get(`/workspaces/${workspaceId}/transactions`, { params });
    return response.data;
  },

  /**
   * Get a single transaction
   */
  getOne: async (workspaceId: string, id: string): Promise<Transaction> => {
    const response = await api.get(`/workspaces/${workspaceId}/transactions/${id}`);
    return response.data;
  },

  /**
   * Create a new transaction
   */
  create: async (workspaceId: string, data: CreateTransactionDto): Promise<Transaction> => {
    const response = await api.post(`/workspaces/${workspaceId}/transactions`, data);
    return response.data;
  },

  /**
   * Update a transaction
   */
  update: async (
    workspaceId: string,
    id: string,
    data: UpdateTransactionDto,
  ): Promise<Transaction> => {
    const response = await api.patch(`/workspaces/${workspaceId}/transactions/${id}`, data);
    return response.data;
  },

  /**
   * Delete a transaction
   */
  delete: async (workspaceId: string, id: string): Promise<void> => {
    await api.delete(`/workspaces/${workspaceId}/transactions/${id}`);
  },
};