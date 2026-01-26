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

export class UpdateRecurringTransactionDto {
  @IsString()
  @MinLength(1)
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string | null;

  @IsNumber()
  @Min(0)
  @IsOptional()
  amount?: number;

  @IsEnum(RecurringTransactionType)
  @IsOptional()
  type?: RecurringTransactionType;

  @IsUUID()
  @IsOptional()
  categoryId?: string | null;

  @IsUUID()
  @IsOptional()
  defaultAccountId?: string | null;

  @IsEnum(RecurringFrequency)
  @IsOptional()
  frequency?: RecurringFrequency;

  @IsNumber()
  @Min(1)
  @Max(31)
  @IsOptional()
  dayOfMonth?: number | null;

  @IsNumber()
  @Min(0)
  @Max(6)
  @IsOptional()
  dayOfWeek?: number | null;

  @IsDateString()
  @IsOptional()
  startDate?: string;

  @IsDateString()
  @IsOptional()
  endDate?: string | null;

  @IsBoolean()
  @IsOptional()
  active?: boolean;
}
