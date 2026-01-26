import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { MonthlyPlan } from './monthly-plan.entity';
import { RecurringTransaction } from '../../recurring-transactions/entities/recurring-transaction.entity';

@Entity('planned_incomes')
export class PlannedIncome extends BaseEntity {
  @Column({ name: 'monthly_plan_id' })
  monthlyPlanId: string;

  @ManyToOne(() => MonthlyPlan, (plan) => plan.plannedIncomes, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'monthly_plan_id' })
  monthlyPlan: MonthlyPlan;

  @Column()
  name: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  amount: number;

  @Column({ name: 'recurring_transaction_id', type: 'uuid', nullable: true })
  recurringTransactionId: string | null;

  @ManyToOne(() => RecurringTransaction, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'recurring_transaction_id' })
  recurringTransaction: RecurringTransaction | null;

  @Column({ name: 'expected_day_of_month', type: 'int', nullable: true })
  expectedDayOfMonth: number | null;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder: number;
}
