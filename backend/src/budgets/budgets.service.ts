import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Budget } from './entities/budget.entity';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';
import { TransferBudgetDto } from './dto/transfer-budget.dto';
import { WorkspaceGateway } from '../websocket/websocket.gateway';
import { ActivityLogService } from '../activity-log/activity-log.service';

@Injectable()
export class BudgetsService {
  constructor(
    @InjectRepository(Budget)
    private readonly budgetRepository: Repository<Budget>,
    private readonly workspaceGateway: WorkspaceGateway,
    private readonly activityLogService: ActivityLogService,
    private dataSource: DataSource,
  ) {}

  async create(
    workspaceId: string,
    createBudgetDto: CreateBudgetDto,
  ): Promise<Budget> {
    const budget = this.budgetRepository.create({
      ...createBudgetDto,
      workspaceId,
      startDate: new Date(createBudgetDto.startDate),
      endDate: createBudgetDto.endDate ? new Date(createBudgetDto.endDate) : null,
    });

    const savedBudget = await this.budgetRepository.save(budget);
    
    // Emit WebSocket event
    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'budget',
      'created',
      savedBudget,
    );
    
    return savedBudget;
  }

  async findAll(workspaceId: string): Promise<Budget[]> {
    return this.budgetRepository.find({
      where: { workspaceId },
      relations: ['category'],
      order: { name: 'ASC' },
    });
  }

  async findOne(workspaceId: string, id: string): Promise<Budget> {
    const budget = await this.budgetRepository.findOne({
      where: { id, workspaceId },
      relations: ['category'],
    });

    if (!budget) {
      throw new NotFoundException('Budget not found');
    }

    return budget;
  }

  async update(
    workspaceId: string,
    id: string,
    updateBudgetDto: UpdateBudgetDto,
  ): Promise<Budget> {
    const budget = await this.findOne(workspaceId, id);

    const updateData: any = { ...updateBudgetDto };
    if (updateBudgetDto.startDate) {
      updateData.startDate = new Date(updateBudgetDto.startDate);
    }
    if (updateBudgetDto.endDate !== undefined) {
      updateData.endDate = updateBudgetDto.endDate
        ? new Date(updateBudgetDto.endDate)
        : null;
    }

    Object.assign(budget, updateData);
    const updatedBudget = await this.budgetRepository.save(budget);
    
    // Emit WebSocket event
    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'budget',
      'updated',
      updatedBudget,
    );
    
    return updatedBudget;
  }

  async remove(workspaceId: string, id: string): Promise<void> {
    const budget = await this.findOne(workspaceId, id);
    
    // Emit WebSocket event before removing
    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'budget',
      'deleted',
      { id: budget.id },
    );
    
    await this.budgetRepository.remove(budget);
  }

  async transfer(
    workspaceId: string,
    userId: string,
    transferBudgetDto: TransferBudgetDto,
  ): Promise<{ fromBudget: Budget; toBudget: Budget }> {
    const { fromBudgetId, toBudgetId, amount } = transferBudgetDto;

    if (fromBudgetId === toBudgetId) {
      throw new BadRequestException('Cannot transfer to the same budget');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const fromBudget = await queryRunner.manager.findOne(Budget, {
        where: { id: fromBudgetId, workspaceId },
      });
      const toBudget = await queryRunner.manager.findOne(Budget, {
        where: { id: toBudgetId, workspaceId },
      });

      if (!fromBudget || !toBudget) {
        throw new NotFoundException('One or both budgets not found');
      }

      // Convert to numbers to ensure correct arithmetic
      fromBudget.amount = Number(fromBudget.amount) - Number(amount);
      toBudget.amount = Number(toBudget.amount) + Number(amount);

      const savedFromBudget = await queryRunner.manager.save(fromBudget);
      const savedToBudget = await queryRunner.manager.save(toBudget);

      await this.activityLogService.log(
        workspaceId,
        userId,
        'BUDGET_TRANSFER',
        'budget',
        fromBudgetId,
        {
          fromBudgetId,
          toBudgetId,
          amount,
          fromBudgetName: fromBudget.name,
          toBudgetName: toBudget.name,
        },
      );

      await queryRunner.commitTransaction();

      // Emit WebSocket events
      this.workspaceGateway.emitResourceUpdate(
        workspaceId,
        'budget',
        'updated',
        savedFromBudget,
      );
      this.workspaceGateway.emitResourceUpdate(
        workspaceId,
        'budget',
        'updated',
        savedToBudget,
      );

      return { fromBudget: savedFromBudget, toBudget: savedToBudget };
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}