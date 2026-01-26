import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Workspace } from './entities/workspace.entity';
import { WorkspaceMember, WorkspaceRole } from '../workspace-members/entities/workspace-member.entity';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { UpdateWorkspaceDto } from './dto/update-workspace.dto';
import { WorkspaceWithRoleDto } from './dto/workspace-with-role.dto';
import { BankAccountsService } from '../bank-accounts/bank-accounts.service';
import { BudgetsService } from '../budgets/budgets.service';
import { TransactionsService } from '../transactions/transactions.service';
import { DashboardStatsDto } from './dto/dashboard-stats.dto';
import { TransactionType } from '../transactions/entities/transaction.entity';

@Injectable()
export class WorkspacesService {
  constructor(
    @InjectRepository(Workspace)
    private workspacesRepository: Repository<Workspace>,
    @InjectRepository(WorkspaceMember)
    private workspaceMembersRepository: Repository<WorkspaceMember>,
    private bankAccountsService: BankAccountsService,
    private budgetsService: BudgetsService,
    private transactionsService: TransactionsService,
  ) {}

  async create(createWorkspaceDto: CreateWorkspaceDto, ownerId: string): Promise<Workspace> {
    // Create workspace
    const workspace = this.workspacesRepository.create({
      ...createWorkspaceDto,
      ownerId,
    });
    const savedWorkspace = await this.workspacesRepository.save(workspace);

    // Add owner as member with OWNER role
    const member = this.workspaceMembersRepository.create({
      workspaceId: savedWorkspace.id,
      userId: ownerId,
      role: WorkspaceRole.OWNER,
    });
    await this.workspaceMembersRepository.save(member);

    return savedWorkspace;
  }

  async findAll(userId: string): Promise<WorkspaceWithRoleDto[]> {
    // Find all workspaces where user is a member, including owner info
    const members = await this.workspaceMembersRepository.find({
      where: { userId },
      relations: ['workspace', 'workspace.owner'],
    });

    return members.map(member => ({
      ...member.workspace,
      ownerEmail: member.workspace.owner?.email || '',
      userRole: member.role,
    }));
  }

  async findOne(id: string, userId: string): Promise<Workspace> {
    // Check if user has access to this workspace
    await this.checkAccess(id, userId);

    const workspace = await this.workspacesRepository.findOne({
      where: { id },
      relations: ['owner'],
    });

    if (!workspace) {
      throw new NotFoundException(`Workspace with ID ${id} not found`);
    }

    return workspace;
  }

  async getDashboard(workspaceId: string, userId: string): Promise<DashboardStatsDto> {
    await this.checkAccess(workspaceId, userId);

    const [accounts, budgets, transactions] = await Promise.all([
      this.bankAccountsService.findAll(workspaceId),
      this.budgetsService.findAll(workspaceId),
      this.transactionsService.findAllPlain(workspaceId),
    ]);

    const totalBalance = accounts.reduce((sum, acc) => sum + Number(acc.balance), 0);

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const monthlyTransactions = transactions.filter(t => {
      const date = new Date(t.date);
      return date >= startOfMonth && date <= endOfMonth;
    });

    const totalIncome = monthlyTransactions
      .filter(t => t.type === TransactionType.INCOME)
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalExpenses = monthlyTransactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + Number(t.amount), 0);

    // Spending by category (all time or monthly? Let's do monthly for dashboard relevance)
    const categorySpending: Record<string, { amount: number; color: string }> = {};
    monthlyTransactions
      .filter(t => t.type === TransactionType.EXPENSE && t.category)
      .forEach(t => {
        const catName = t.category!.name;
        if (!categorySpending[catName]) {
          categorySpending[catName] = { amount: 0, color: t.category!.color || '#8E8E93' };
        }
        categorySpending[catName].amount += Number(t.amount);
      });

    const spendingBycategory = Object.entries(categorySpending)
      .map(([category, { amount, color }]) => ({ category, amount, color }))
      .sort((a, b) => b.amount - a.amount);

    return {
      totalBalance,
      totalIncome,
      totalExpenses,
      accounts: accounts.slice(0, 3), // Top 3 accounts
      budgets: budgets.slice(0, 3),   // Top 3 budgets
      recentTransactions: transactions.slice(0, 5), // Last 5 transactions
      spendingBycategory,
    };
  }

  async update(id: string, updateWorkspaceDto: UpdateWorkspaceDto, userId: string): Promise<Workspace> {
    // Check if user has admin access
    await this.checkAccess(id, userId, [WorkspaceRole.OWNER, WorkspaceRole.ADMIN]);

    await this.workspacesRepository.update(id, updateWorkspaceDto);
    
    const workspace = await this.workspacesRepository.findOne({ where: { id } });
    if (!workspace) {
      throw new NotFoundException(`Workspace with ID ${id} not found`);
    }

    return workspace;
  }

  async remove(id: string, userId: string): Promise<void> {
    // Only owner can delete workspace
    await this.checkAccess(id, userId, [WorkspaceRole.OWNER]);

    const result = await this.workspacesRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Workspace with ID ${id} not found`);
    }
  }

  async getMembers(workspaceId: string, userId: string): Promise<WorkspaceMember[]> {
    // Check if user has access to this workspace
    await this.checkAccess(workspaceId, userId);

    return this.workspaceMembersRepository.find({
      where: { workspaceId },
      relations: ['user'],
    });
  }

  async addMember(
    workspaceId: string,
    memberUserId: string,
    role: WorkspaceRole,
    invitedBy: string,
  ): Promise<WorkspaceMember> {
    // Check if inviter has admin access
    await this.checkAccess(workspaceId, invitedBy, [WorkspaceRole.OWNER, WorkspaceRole.ADMIN]);

    // Check if user is already a member
    const existingMember = await this.workspaceMembersRepository.findOne({
      where: { workspaceId, userId: memberUserId },
    });

    if (existingMember) {
      throw new ForbiddenException('User is already a member of this workspace');
    }

    const member = this.workspaceMembersRepository.create({
      workspaceId,
      userId: memberUserId,
      role,
      invitedBy,
    });

    return this.workspaceMembersRepository.save(member);
  }

  async removeMember(workspaceId: string, memberUserId: string, requestingUserId: string): Promise<void> {
    // Check if requester has admin access
    const requester = await this.checkAccess(workspaceId, requestingUserId, [WorkspaceRole.OWNER, WorkspaceRole.ADMIN]);

    // Check if member exists
    const member = await this.workspaceMembersRepository.findOne({
      where: { workspaceId, userId: memberUserId },
    });

    if (!member) {
      throw new NotFoundException('Member not found in workspace');
    }

    // Safety: prevent removing the last owner
    if (member.role === WorkspaceRole.OWNER) {
      const ownerCount = await this.workspaceMembersRepository.count({
        where: { workspaceId, role: WorkspaceRole.OWNER },
      });
      if (ownerCount <= 1) {
        throw new ForbiddenException('Cannot remove the last owner of the workspace');
      }
    }

    await this.workspaceMembersRepository.remove(member);
  }

  async updateMemberRole(
    workspaceId: string,
    memberUserId: string,
    role: WorkspaceRole,
    requestingUserId: string,
  ): Promise<WorkspaceMember> {
    // Check if requester has owner access
    await this.checkAccess(workspaceId, requestingUserId, [WorkspaceRole.OWNER]);

    const member = await this.workspaceMembersRepository.findOne({
      where: { workspaceId, userId: memberUserId },
    });

    if (!member) {
      throw new NotFoundException('Member not found in workspace');
    }

    // Safety: prevent changing the last owner's role
    if (member.role === WorkspaceRole.OWNER && role !== WorkspaceRole.OWNER) {
      const ownerCount = await this.workspaceMembersRepository.count({
        where: { workspaceId, role: WorkspaceRole.OWNER },
      });
      if (ownerCount <= 1) {
        throw new ForbiddenException('Cannot change the role of the last owner');
      }
    }

    member.role = role;
    return this.workspaceMembersRepository.save(member);
  }

  private async checkAccess(
    workspaceId: string,
    userId: string,
    allowedRoles: WorkspaceRole[] = Object.values(WorkspaceRole),
  ): Promise<WorkspaceMember> {
    const member = await this.workspaceMembersRepository.findOne({
      where: { workspaceId, userId },
    });

    if (!member) {
      throw new ForbiddenException('You do not have access to this workspace');
    }

    if (!allowedRoles.includes(member.role)) {
      throw new ForbiddenException('You do not have permission to perform this action');
    }

    return member;
  }
}
