import {
  IsString,
  IsNumber,
  IsOptional,
  IsUUID,
  IsInt,
  Min,
  MinLength,
} from 'class-validator';

export class UpdateBudgetLineItemDto {
  @IsString()
  @MinLength(1)
  @IsOptional()
  name?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  amount?: number;

  @IsUUID()
  @IsOptional()
  recurringTransactionId?: string | null;

  @IsString()
  @IsOptional()
  notes?: string | null;

  @IsInt()
  @IsOptional()
  sortOrder?: number;
}
