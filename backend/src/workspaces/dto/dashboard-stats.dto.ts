import { BankAccount } from '../../bank-accounts/entities/bank-account.entity';
import { Budget } from '../../budgets/entities/budget.entity';
import { Transaction } from '../../transactions/entities/transaction.entity';

export class DashboardStatsDto {
  totalBalance: number;
  totalIncome: number; // This month
  totalExpenses: number; // This month
  accounts: BankAccount[];
  budgets: Budget[];
  recentTransactions: Transaction[];
  spendingBycategory: { category: string; amount: number; color: string }[];
}
