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

export class CreatePlannedIncomeDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsUUID()
  @IsOptional()
  recurringTransactionId?: string;

  @IsInt()
  @Min(1)
  @Max(31)
  @IsOptional()
  expectedDayOfMonth?: number;

  @IsInt()
  @IsOptional()
  sortOrder?: number;
}
