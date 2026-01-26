import {
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';
import { MonthlyPlanStatus } from '../entities/monthly-plan.entity';

export class UpdateMonthlyPlanDto {
  @IsEnum(MonthlyPlanStatus)
  @IsOptional()
  status?: MonthlyPlanStatus;

  @IsString()
  @IsOptional()
  notes?: string;
}
