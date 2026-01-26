import {
  IsString,
  IsNumber,
  IsOptional,
  IsUUID,
  IsBoolean,
  IsInt,
  Min,
  Max,
  MinLength,
} from 'class-validator';

export class UpdatePlannedBudgetDto {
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
  categoryId?: string | null;

  @IsString()
  @IsOptional()
  icon?: string | null;

  @IsString()
  @IsOptional()
  color?: string | null;

  @IsInt()
  @IsOptional()
  sortOrder?: number;

  @IsBoolean()
  @IsOptional()
  weeklyBreakdown?: boolean;

  @IsInt()
  @Min(4)
  @Max(5)
  @IsOptional()
  weeksInMonth?: number;
}
