import api from './index';

export enum AccountType {
  CHECKING = 'checking',
  SAVINGS = 'savings',
  CREDIT_CARD = 'credit_card',
  CASH = 'cash',
  INVESTMENT = 'investment',
  OTHER = 'other',
}

export interface BankAccount {
  id: string;
  workspaceId: string;
  name: string;
  type: AccountType;
  balance: number;
  currency?: string;
  bankName?: string;
  accountNumber?: string;
  color?: string;
  icon?: string;
  active: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBankAccountDto {
  name: string;
  type?: AccountType;
  balance?: number;
  currency?: string;
  bankName?: string;
  accountNumber?: string;
  color?: string;
  icon?: string;
  active?: boolean;
  notes?: string;
}

export interface UpdateBankAccountDto extends Partial<CreateBankAccountDto> {}

export const bankAccountsApi = {
  /**
   * Get all bank accounts for a workspace
   */
  getAll: async (workspaceId: string): Promise<BankAccount[]> => {
    const response = await api.get(`/workspaces/${workspaceId}/bank-accounts`);
    return response.data;
  },

  /**
   * Get a single bank account
   */
  getOne: async (workspaceId: string, accountId: string): Promise<BankAccount> => {
    const response = await api.get(`/workspaces/${workspaceId}/bank-accounts/${accountId}`);
    return response.data;
  },

  /**
   * Create a new bank account
   */
  create: async (workspaceId: string, data: CreateBankAccountDto): Promise<BankAccount> => {
    const response = await api.post(`/workspaces/${workspaceId}/bank-accounts`, data);
    return response.data;
  },

  /**
   * Update a bank account
   */
  update: async (
    workspaceId: string,
    accountId: string,
    data: UpdateBankAccountDto,
  ): Promise<BankAccount> => {
    const response = await api.patch(`/workspaces/${workspaceId}/bank-accounts/${accountId}`, data);
    return response.data;
  },

  /**
   * Delete a bank account
   */
  delete: async (workspaceId: string, accountId: string): Promise<void> => {
    await api.delete(`/workspaces/${workspaceId}/bank-accounts/${accountId}`);
  },

  /**
   * Get balance for a bank account
   */
  getBalance: async (workspaceId: string, accountId: string): Promise<{ balance: number }> => {
    const response = await api.get(`/workspaces/${workspaceId}/bank-accounts/${accountId}/balance`);
    return response.data;
  },
};
