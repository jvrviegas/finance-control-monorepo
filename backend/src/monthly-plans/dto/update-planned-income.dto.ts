import {
  IsString,
  IsNumber,
  IsOptional,
  IsUUID,
  IsInt,
  Min,
  Max,
  MinLength,
} from 'class-validator';

export class UpdatePlannedIncomeDto {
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

  @IsInt()
  @Min(1)
  @Max(31)
  @IsOptional()
  expectedDayOfMonth?: number | null;

  @IsInt()
  @IsOptional()
  sortOrder?: number;
}
