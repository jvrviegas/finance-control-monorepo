import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MonthlyPlansService } from './monthly-plans.service';
import { MonthlyPlansController } from './monthly-plans.controller';
import { MonthlyPlan } from './entities/monthly-plan.entity';
import { PlannedBudget } from './entities/planned-budget.entity';
import { BudgetLineItem } from './entities/budget-line-item.entity';
import { PlannedIncome } from './entities/planned-income.entity';
import { AuthModule } from '../auth/auth.module';
import { WorkspaceMembersModule } from '../workspace-members/workspace-members.module';
import { WebsocketModule } from '../websocket/websocket.module';
import { RecurringTransactionsModule } from '../recurring-transactions/recurring-transactions.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MonthlyPlan,
      PlannedBudget,
      BudgetLineItem,
      PlannedIncome,
    ]),
    AuthModule,
    WorkspaceMembersModule,
    WebsocketModule,
    RecurringTransactionsModule,
  ],
  controllers: [MonthlyPlansController],
  providers: [MonthlyPlansService],
  exports: [MonthlyPlansService],
})
export class MonthlyPlansModule {}
