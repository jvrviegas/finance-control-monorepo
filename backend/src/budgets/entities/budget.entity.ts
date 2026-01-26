import { Entity, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Workspace } from '../../workspaces/entities/workspace.entity';
import { Category } from '../../categories/entities/category.entity';
import { PlannedBudget } from '../../monthly-plans/entities/planned-budget.entity';

export enum BudgetPeriod {
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  YEARLY = 'yearly',
  CUSTOM = 'custom',
}

@Entity('budgets')
export class Budget extends BaseEntity {
  @Column({ name: 'workspace_id' })
  workspaceId: string;

  @ManyToOne(() => Workspace)
  @JoinColumn({ name: 'workspace_id' })
  workspace: Workspace;

  @Column({ name: 'category_id', type: 'uuid', nullable: true })
  categoryId: string | null;

  @ManyToOne(() => Category, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'category_id' })
  category: Category | null;

  @Column()
  name: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  amount: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  spent: number;

  @Column({
    type: 'enum',
    enum: BudgetPeriod,
    default: BudgetPeriod.MONTHLY,
  })
  period: BudgetPeriod;

  @Column({ name: 'start_date', type: 'timestamp' })
  startDate: Date;

  @Column({ name: 'end_date', type: 'timestamp', nullable: true })
  endDate: Date | null;

  @Column({ default: true })
  active: boolean;

  @Column({ type: 'varchar', nullable: true })
  icon: string | null;

  @Column({ type: 'varchar', nullable: true })
  color: string | null;

  // Sub-budget support
  @Column({ name: 'parent_budget_id', type: 'uuid', nullable: true })
  parentBudgetId: string | null;

  @ManyToOne(() => Budget, (budget) => budget.children, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'parent_budget_id' })
  parent: Budget | null;

  @OneToMany(() => Budget, (budget) => budget.parent)
  children: Budget[];

  // Weekly tracking
  @Column({ name: 'weekly_amount', type: 'decimal', precision: 15, scale: 2, nullable: true })
  weeklyAmount: number | null;

  @Column({ name: 'weeks_in_period', type: 'int', nullable: true })
  weeksInPeriod: number | null;

  // Link to planning
  @Column({ name: 'source_planned_budget_id', type: 'uuid', nullable: true })
  sourcePlannedBudgetId: string | null;

  @ManyToOne(() => PlannedBudget, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'source_planned_budget_id' })
  sourcePlannedBudget: PlannedBudget | null;
}
