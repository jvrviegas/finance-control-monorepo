import {
  IsString,
  IsEnum,
  IsOptional,
  IsUUID,
  IsBoolean,
  IsNumber,
  IsDateString,
  Min,
  Max,
  MinLength,
} from 'class-validator';
import {
  RecurringFrequency,
  RecurringTransactionType,
} from '../entities/recurring-transaction.entity';

export class CreateRecurringTransactionDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsEnum(RecurringTransactionType)
  type: RecurringTransactionType;

  @IsUUID()
  @IsOptional()
  categoryId?: string;

  @IsUUID()
  @IsOptional()
  defaultAccountId?: string;

  @IsEnum(RecurringFrequency)
  frequency: RecurringFrequency;

  @IsNumber()
  @Min(1)
  @Max(31)
  @IsOptional()
  dayOfMonth?: number;

  @IsNumber()
  @Min(0)
  @Max(6)
  @IsOptional()
  dayOfWeek?: number;

  @IsDateString()
  startDate: string;

  @IsDateString()
  @IsOptional()
  endDate?: string;

  @IsBoolean()
  @IsOptional()
  active?: boolean;
}
