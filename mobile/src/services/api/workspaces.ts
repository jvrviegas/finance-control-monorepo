import api from './index';
import { BankAccount } from './bankAccounts';
import { Budget } from './budgets';
import { Transaction } from './transactions';

export enum WorkspaceRole {
  OWNER = 'owner',
  ADMIN = 'admin',
  EDITOR = 'editor',
  VIEWER = 'viewer',
}

export interface Workspace {
  id: string;
  name: string;
  currency: string;
  ownerId: string;
  ownerEmail: string;
  userRole: WorkspaceRole;
}

export interface DashboardStats {
  totalBalance: number;
  totalIncome: number;
  totalExpenses: number;
  accounts: BankAccount[];
  budgets: Budget[];
  recentTransactions: Transaction[];
  spendingBycategory: { category: string; amount: number; color: string }[];
}

export const workspacesApi = {
  findAll: async () => {
    const response = await api.get<Workspace[]>('/workspaces');
    return response.data;
  },

  findOne: async (id: string) => {
    const response = await api.get<Workspace>(`/workspaces/${id}`);
    return response.data;
  },

  getDashboard: async (id: string): Promise<DashboardStats> => {
    const response = await api.get<DashboardStats>(`/workspaces/${id}/dashboard`);
    return response.data;
  },

  create: async (data: { name: string; currency?: string }) => {
    const response = await api.post<Workspace>('/workspaces', data);
    return response.data;
  },

  update: async (id: string, data: { name?: string; currency?: string }) => {
    const response = await api.patch<Workspace>(`/workspaces/${id}`, data);
    return response.data;
  },

  remove: async (id: string) => {
    await api.delete(`/workspaces/${id}`);
  },
};
