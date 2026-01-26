import { Entity, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { MonthlyPlan } from './monthly-plan.entity';
import { Category } from '../../categories/entities/category.entity';
import { BudgetLineItem } from './budget-line-item.entity';

@Entity('planned_budgets')
export class PlannedBudget extends BaseEntity {
  @Column({ name: 'monthly_plan_id' })
  monthlyPlanId: string;

  @ManyToOne(() => MonthlyPlan, (plan) => plan.plannedBudgets, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'monthly_plan_id' })
  monthlyPlan: MonthlyPlan;

  @Column({ name: 'category_id', type: 'uuid', nullable: true })
  categoryId: string | null;

  @ManyToOne(() => Category, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'category_id' })
  category: Category | null;

  @Column()
  name: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  amount: number;

  @Column({ type: 'varchar', nullable: true })
  icon: string | null;

  @Column({ type: 'varchar', nullable: true })
  color: string | null;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder: number;

  @Column({ name: 'weekly_breakdown', default: false })
  weeklyBreakdown: boolean;

  @Column({ name: 'weeks_in_month', type: 'int', default: 4 })
  weeksInMonth: number;

  @OneToMany(() => BudgetLineItem, (item) => item.plannedBudget, {
    cascade: true,
  })
  lineItems: BudgetLineItem[];
}
