import { IsNotEmpty, IsNumber, IsUUID, Min } from 'class-validator';

export class TransferBudgetDto {
  @IsNotEmpty()
  @IsUUID()
  fromBudgetId: string;

  @IsNotEmpty()
  @IsUUID()
  toBudgetId: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(0.01)
  amount: number;
}
