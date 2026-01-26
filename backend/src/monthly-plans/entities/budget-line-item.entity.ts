import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { PlannedBudget } from './planned-budget.entity';
import { RecurringTransaction } from '../../recurring-transactions/entities/recurring-transaction.entity';

@Entity('budget_line_items')
export class BudgetLineItem extends BaseEntity {
  @Column({ name: 'planned_budget_id' })
  plannedBudgetId: string;

  @ManyToOne(() => PlannedBudget, (budget) => budget.lineItems, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'planned_budget_id' })
  plannedBudget: PlannedBudget;

  @Column()
  name: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  amount: number;

  @Column({ name: 'recurring_transaction_id', type: 'uuid', nullable: true })
  recurringTransactionId: string | null;

  @ManyToOne(() => RecurringTransaction, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'recurring_transaction_id' })
  recurringTransaction: RecurringTransaction | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder: number;
}
