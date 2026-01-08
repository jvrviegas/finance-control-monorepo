import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Budget } from './entities/budget.entity';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';
import { WorkspaceGateway } from '../websocket/websocket.gateway';

@Injectable()
export class BudgetsService {
  constructor(
    @InjectRepository(Budget)
    private readonly budgetRepository: Repository<Budget>,
    private readonly workspaceGateway: WorkspaceGateway,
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
}