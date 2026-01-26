import { IsBoolean, IsOptional, IsUUID } from 'class-validator';

export class ImportPlanDto {
  @IsBoolean()
  @IsOptional()
  createSubBudgets?: boolean;

  @IsBoolean()
  @IsOptional()
  createPendingTransactions?: boolean;

  @IsUUID()
  @IsOptional()
  defaultAccountId?: string;
}

export interface ImportPreview {
  budgetsToCreate: number;
  subBudgetsToCreate: number;
  transactionsToCreate: number;
  totalBudgetAmount: number;
  totalIncomeAmount: number;
}
