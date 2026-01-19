import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Transaction, TransactionType } from './entities/transaction.entity';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { BankAccount } from '../bank-accounts/entities/bank-account.entity';
import { Budget } from '../budgets/entities/budget.entity';
import { ActivityLogService } from '../activity-log/activity-log.service';
import { WorkspaceGateway } from '../websocket/websocket.gateway';

import { PaginationDto, PaginatedResult } from '../common/dto/pagination.dto';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
    @InjectRepository(BankAccount)
    private readonly bankAccountRepository: Repository<BankAccount>,
    @InjectRepository(Budget)
    private readonly budgetRepository: Repository<Budget>,
    private dataSource: DataSource,
    private readonly activityLogService: ActivityLogService,
    private readonly workspaceGateway: WorkspaceGateway,
  ) {}

  async create(
    workspaceId: string,
    userId: string,
    createTransactionDto: CreateTransactionDto,
  ): Promise<Transaction> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const { accountId, budgetId, amount, type, toAccountId } =
        createTransactionDto;

      const account = await queryRunner.manager.findOne(BankAccount, {
        where: { id: accountId, workspaceId },
      });
      if (!account) {
        throw new NotFoundException('Bank account not found');
      }

      if (type === TransactionType.EXPENSE) {
        account.balance = Number(account.balance) - Number(amount);
      } else if (type === TransactionType.INCOME) {
        account.balance = Number(account.balance) + Number(amount);
      } else if (type === TransactionType.TRANSFER) {
        if (!toAccountId) {
          throw new BadRequestException('Target account is required for transfers');
        }
        const toAccount = await queryRunner.manager.findOne(BankAccount, {
          where: { id: toAccountId, workspaceId },
        });
        if (!toAccount) {
          throw new NotFoundException('Target bank account not found');
        }
        account.balance = Number(account.balance) - Number(amount);
        toAccount.balance = Number(toAccount.balance) + Number(amount);
        await queryRunner.manager.save(toAccount);
      }
      await queryRunner.manager.save(account);

      if (type === TransactionType.EXPENSE && budgetId) {
        const budget = await queryRunner.manager.findOne(Budget, {
          where: { id: budgetId, workspaceId },
        });
        if (budget) {
          budget.spent = Number(budget.spent) + Number(amount);
          await queryRunner.manager.save(budget);
        }
      }

      const transaction = queryRunner.manager.create(Transaction, {
        ...createTransactionDto,
        workspaceId,
        date: new Date(createTransactionDto.date),
      });

      const savedTransaction = await queryRunner.manager.save(transaction);

      await this.activityLogService.log(
        workspaceId,
        userId,
        'TRANSACTION_CREATED',
        'transaction',
        savedTransaction.id,
        { amount: savedTransaction.amount, type: savedTransaction.type },
      );

      await queryRunner.commitTransaction();
      
      // Emit WebSocket event after successful commit
      this.workspaceGateway.emitResourceUpdate(
        workspaceId,
        'transaction',
        'created',
        savedTransaction,
      );
      
      return savedTransaction;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(
    workspaceId: string,
    paginationDto: PaginationDto,
  ): Promise<PaginatedResult<Transaction>> {
    const { page = 1, limit = 20 } = paginationDto;
    const skip = (page - 1) * limit;

    const [data, totalItems] = await this.transactionRepository.findAndCount({
      where: { workspaceId },
      relations: ['account', 'category', 'budget', 'toAccount'],
      order: { date: 'DESC', createdAt: 'DESC' },
      take: limit,
      skip,
    });

    const totalPages = Math.ceil(totalItems / limit);

    return {
      data,
      meta: {
        totalItems,
        itemCount: data.length,
        itemsPerPage: limit,
        totalPages,
        currentPage: page,
      },
    };
  }

  // Internal method to get all transactions without pagination for dashboard calculations
  async findAllPlain(workspaceId: string): Promise<Transaction[]> {
    return this.transactionRepository.find({
      where: { workspaceId },
      relations: ['account', 'category', 'budget', 'toAccount'],
      order: { date: 'DESC', createdAt: 'DESC' },
    });
  }

  async findOne(workspaceId: string, id: string): Promise<Transaction> {
    const transaction = await this.transactionRepository.findOne({
      where: { id, workspaceId },
      relations: ['account', 'category', 'budget', 'toAccount'],
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return transaction;
  }

  async update(
    workspaceId: string,
    id: string,
    userId: string,
    updateTransactionDto: UpdateTransactionDto,
  ): Promise<Transaction> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const transaction = await queryRunner.manager.findOne(Transaction, {
        where: { id, workspaceId },
      });
      if (!transaction) {
        throw new NotFoundException('Transaction not found');
      }

      await this.revertTransactionChanges(queryRunner.manager, transaction);

      const updatedTransaction = Object.assign(transaction, {
        ...updateTransactionDto,
        date: updateTransactionDto.date ? new Date(updateTransactionDto.date) : transaction.date,
      });

      await this.applyTransactionChanges(queryRunner.manager, updatedTransaction);

      const savedTransaction = await queryRunner.manager.save(updatedTransaction);

      await this.activityLogService.log(
        workspaceId,
        userId,
        'TRANSACTION_UPDATED',
        'transaction',
        savedTransaction.id,
        { amount: savedTransaction.amount, type: savedTransaction.type },
      );

      await queryRunner.commitTransaction();
      
      // Emit WebSocket event after successful commit
      this.workspaceGateway.emitResourceUpdate(
        workspaceId,
        'transaction',
        'updated',
        savedTransaction,
      );
      
      return savedTransaction;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async remove(workspaceId: string, id: string, userId: string): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const transaction = await queryRunner.manager.findOne(Transaction, {
        where: { id, workspaceId },
      });
      if (!transaction) {
        throw new NotFoundException('Transaction not found');
      }

      await this.revertTransactionChanges(queryRunner.manager, transaction);

      await queryRunner.manager.remove(transaction);

      await this.activityLogService.log(
        workspaceId,
        userId,
        'TRANSACTION_DELETED',
        'transaction',
        id,
        { amount: transaction.amount, type: transaction.type },
      );

      await queryRunner.commitTransaction();
      
      // Emit WebSocket event after successful commit
      this.workspaceGateway.emitResourceUpdate(
        workspaceId,
        'transaction',
        'deleted',
        { id },
      );
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  private async applyTransactionChanges(manager: any, transaction: Transaction) {
    const { accountId, budgetId, amount, type, toAccountId, workspaceId } = transaction;

    const account = await manager.findOne(BankAccount, { where: { id: accountId, workspaceId } });
    if (!account) throw new NotFoundException('Bank account not found');

    if (type === TransactionType.EXPENSE) {
      account.balance = Number(account.balance) - Number(amount);
    } else if (type === TransactionType.INCOME) {
      account.balance = Number(account.balance) + Number(amount);
    } else if (type === TransactionType.TRANSFER) {
      if (!toAccountId) throw new BadRequestException('Target account is required for transfers');
      const toAccount = await manager.findOne(BankAccount, { where: { id: toAccountId, workspaceId } });
      if (!toAccount) throw new NotFoundException('Target bank account not found');
      account.balance = Number(account.balance) - Number(amount);
      toAccount.balance = Number(toAccount.balance) + Number(amount);
      await manager.save(toAccount);
    }
    await manager.save(account);

    if (type === TransactionType.EXPENSE && budgetId) {
      const budget = await manager.findOne(Budget, { where: { id: budgetId, workspaceId } });
      if (budget) {
        budget.spent = Number(budget.spent) + Number(amount);
        await manager.save(budget);
      }
    }
  }

  private async revertTransactionChanges(manager: any, transaction: Transaction) {
    const { accountId, budgetId, amount, type, toAccountId, workspaceId } = transaction;

    const account = await manager.findOne(BankAccount, { where: { id: accountId, workspaceId } });
    if (account) {
      if (type === TransactionType.EXPENSE) {
        account.balance = Number(account.balance) + Number(amount);
      } else if (type === TransactionType.INCOME) {
        account.balance = Number(account.balance) - Number(amount);
      } else if (type === TransactionType.TRANSFER) {
        if (toAccountId) {
          const toAccount = await manager.findOne(BankAccount, { where: { id: toAccountId, workspaceId } });
          if (toAccount) {
            account.balance = Number(account.balance) + Number(amount);
            toAccount.balance = Number(toAccount.balance) - Number(amount);
            await manager.save(toAccount);
          }
        }
      }
      await manager.save(account);
    }

    if (type === TransactionType.EXPENSE && budgetId) {
      const budget = await manager.findOne(Budget, { where: { id: budgetId, workspaceId } });
      if (budget) {
        budget.spent = Number(budget.spent) - Number(amount);
        await manager.save(budget);
      }
    }
  }
}
