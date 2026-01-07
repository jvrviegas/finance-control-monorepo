import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransactionsService } from './transactions.service';
import { TransactionsController } from './transactions.controller';
import { Transaction } from './entities/transaction.entity';
import { BankAccount } from '../bank-accounts/entities/bank-account.entity';
import { Budget } from '../budgets/entities/budget.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Transaction, BankAccount, Budget])],
  controllers: [TransactionsController],
  providers: [TransactionsService],
  exports: [TransactionsService],
})
export class TransactionsModule {}