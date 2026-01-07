import {
  IsString,
  IsEnum,
  IsOptional,
  IsUUID,
  IsNumber,
  IsDateString,
  MinLength,
} from 'class-validator';
import { TransactionType, TransactionStatus } from '../entities/transaction.entity';

export class UpdateTransactionDto {
  @IsString()
  @MinLength(1)
  @IsOptional()
  description?: string;

  @IsNumber()
  @IsOptional()
  amount?: number;

  @IsEnum(TransactionType)
  @IsOptional()
  type?: TransactionType;

  @IsDateString()
  @IsOptional()
  date?: string;

  @IsUUID()
  @IsOptional()
  accountId?: string;

  @IsUUID()
  @IsOptional()
  categoryId?: string;

  @IsUUID()
  @IsOptional()
  budgetId?: string;

  @IsString()
  @IsOptional()
  payee?: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsEnum(TransactionStatus)
  @IsOptional()
  status?: TransactionStatus;

  @IsUUID()
  @IsOptional()
  toAccountId?: string;
}
