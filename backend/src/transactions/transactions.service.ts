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
  ) {}

  async create(
    workspaceId: string,
    createTransactionDto: CreateTransactionDto,
  ): Promise<Transaction> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const { accountId, budgetId, amount, type, toAccountId } =
        createTransactionDto;

      // 1. Validate Account
      const account = await queryRunner.manager.findOne(BankAccount, {
        where: { id: accountId, workspaceId },
      });
      if (!account) {
        throw new NotFoundException('Bank account not found');
      }

      // 2. Update Account Balance
      if (type === TransactionType.EXPENSE) {
        account.balance = Number(account.balance) - Number(amount);
      } else if (type === TransactionType.INCOME) {
        account.balance = Number(account.balance) + Number(amount);
      } else if (type === TransactionType.TRANSFER) {
        if (!toAccountId) {
          throw new BadRequestException(
            'Target account is required for transfers',
          );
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

      // 3. Update Budget Spent (if applicable)
      if (type === TransactionType.EXPENSE && budgetId) {
        const budget = await queryRunner.manager.findOne(Budget, {
          where: { id: budgetId, workspaceId },
        });
        if (budget) {
          budget.spent = Number(budget.spent) + Number(amount);
          await queryRunner.manager.save(budget);
        }
      }

      // 4. Create Transaction
      const transaction = queryRunner.manager.create(Transaction, {
        ...createTransactionDto,
        workspaceId,
        date: new Date(createTransactionDto.date),
      });

      const savedTransaction = await queryRunner.manager.save(transaction);

      await queryRunner.commitTransaction();
      return savedTransaction;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(workspaceId: string): Promise<Transaction[]> {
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
    updateTransactionDto: UpdateTransactionDto,
  ): Promise<Transaction> {
    // This is more complex because we need to revert old changes and apply new ones
    // For simplicity in this initial implementation, I'll restrict what can be updated
    // or implement the full revert logic.
    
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

      // 1. Revert old balance/budget changes
      await this.revertTransactionChanges(queryRunner.manager, transaction);

      // 2. Apply new changes (similar to create logic but on the same entity)
      const updatedTransaction = Object.assign(transaction, {
        ...updateTransactionDto,
        date: updateTransactionDto.date ? new Date(updateTransactionDto.date) : transaction.date,
      });

      // 3. Apply new balance/budget changes
      await this.applyTransactionChanges(queryRunner.manager, updatedTransaction);

      const savedTransaction = await queryRunner.manager.save(updatedTransaction);

      await queryRunner.commitTransaction();
      return savedTransaction;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async remove(workspaceId: string, id: string): Promise<void> {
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

      // Revert changes
      await this.revertTransactionChanges(queryRunner.manager, transaction);

      await queryRunner.manager.remove(transaction);

      await queryRunner.commitTransaction();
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