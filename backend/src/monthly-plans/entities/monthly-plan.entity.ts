import { Entity, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Workspace } from '../../workspaces/entities/workspace.entity';
import { PlannedBudget } from './planned-budget.entity';
import { PlannedIncome } from './planned-income.entity';

export enum MonthlyPlanStatus {
  DRAFT = 'draft',
  FINALIZED = 'finalized',
  IMPORTED = 'imported',
}

@Entity('monthly_plans')
export class MonthlyPlan extends BaseEntity {
  @Column({ name: 'workspace_id' })
  workspaceId: string;

  @ManyToOne(() => Workspace)
  @JoinColumn({ name: 'workspace_id' })
  workspace: Workspace;

  @Column({ type: 'int' })
  year: number;

  @Column({ type: 'int' })
  month: number;

  @Column({
    type: 'enum',
    enum: MonthlyPlanStatus,
    default: MonthlyPlanStatus.DRAFT,
  })
  status: MonthlyPlanStatus;

  @Column({ name: 'imported_at', type: 'timestamp', nullable: true })
  importedAt: Date | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @OneToMany(() => PlannedBudget, (budget) => budget.monthlyPlan, {
    cascade: true,
  })
  plannedBudgets: PlannedBudget[];

  @OneToMany(() => PlannedIncome, (income) => income.monthlyPlan, {
    cascade: true,
  })
  plannedIncomes: PlannedIncome[];
}
