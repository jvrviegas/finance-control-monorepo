import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  RecurringTransaction,
  RecurringTransactionType,
} from './entities/recurring-transaction.entity';
import { CreateRecurringTransactionDto } from './dto/create-recurring-transaction.dto';
import { UpdateRecurringTransactionDto } from './dto/update-recurring-transaction.dto';
import { WorkspaceGateway } from '../websocket/websocket.gateway';

@Injectable()
export class RecurringTransactionsService {
  constructor(
    @InjectRepository(RecurringTransaction)
    private readonly recurringTransactionRepository: Repository<RecurringTransaction>,
    private readonly workspaceGateway: WorkspaceGateway,
  ) {}

  async create(
    workspaceId: string,
    createDto: CreateRecurringTransactionDto,
  ): Promise<RecurringTransaction> {
    const recurringTransaction = this.recurringTransactionRepository.create({
      ...createDto,
      workspaceId,
    });

    const saved =
      await this.recurringTransactionRepository.save(recurringTransaction);

    const withRelations = await this.findOne(workspaceId, saved.id);

    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'recurring_transaction',
      'created',
      withRelations,
    );

    return withRelations;
  }

  async findAll(
    workspaceId: string,
    type?: RecurringTransactionType,
  ): Promise<RecurringTransaction[]> {
    const where: Record<string, unknown> = { workspaceId };
    if (type) {
      where.type = type;
    }

    return this.recurringTransactionRepository.find({
      where,
      relations: ['category', 'defaultAccount'],
      order: { name: 'ASC' },
    });
  }

  async findActive(workspaceId: string): Promise<RecurringTransaction[]> {
    return this.recurringTransactionRepository.find({
      where: { workspaceId, active: true },
      relations: ['category', 'defaultAccount'],
      order: { name: 'ASC' },
    });
  }

  async findOne(
    workspaceId: string,
    id: string,
  ): Promise<RecurringTransaction> {
    const recurringTransaction =
      await this.recurringTransactionRepository.findOne({
        where: { id, workspaceId },
        relations: ['category', 'defaultAccount'],
      });

    if (!recurringTransaction) {
      throw new NotFoundException('Recurring transaction not found');
    }

    return recurringTransaction;
  }

  async update(
    workspaceId: string,
    id: string,
    updateDto: UpdateRecurringTransactionDto,
  ): Promise<RecurringTransaction> {
    const recurringTransaction = await this.findOne(workspaceId, id);

    Object.assign(recurringTransaction, updateDto);
    await this.recurringTransactionRepository.save(recurringTransaction);

    const updated = await this.findOne(workspaceId, id);

    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'recurring_transaction',
      'updated',
      updated,
    );

    return updated;
  }

  async remove(workspaceId: string, id: string): Promise<void> {
    const recurringTransaction = await this.findOne(workspaceId, id);

    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'recurring_transaction',
      'deleted',
      { id: recurringTransaction.id },
    );

    await this.recurringTransactionRepository.remove(recurringTransaction);
  }

  async toggleActive(
    workspaceId: string,
    id: string,
  ): Promise<RecurringTransaction> {
    const recurringTransaction = await this.findOne(workspaceId, id);
    recurringTransaction.active = !recurringTransaction.active;
    await this.recurringTransactionRepository.save(recurringTransaction);

    const updated = await this.findOne(workspaceId, id);

    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'recurring_transaction',
      'updated',
      updated,
    );

    return updated;
  }
}
