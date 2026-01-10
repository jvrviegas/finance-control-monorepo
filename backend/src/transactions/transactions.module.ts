import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransactionsService } from './transactions.service';
import { TransactionsController } from './transactions.controller';
import { Transaction } from './entities/transaction.entity';
import { BankAccount } from '../bank-accounts/entities/bank-account.entity';
import { Budget } from '../budgets/entities/budget.entity';
import { AuthModule } from '../auth/auth.module';
import { WorkspaceMembersModule } from '../workspace-members/workspace-members.module';
import { WebsocketModule } from '../websocket/websocket.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Transaction, BankAccount, Budget]),
    forwardRef(() => AuthModule),
    WorkspaceMembersModule,
    forwardRef(() => WebsocketModule),
  ],
  controllers: [TransactionsController],
  providers: [TransactionsService],
  exports: [TransactionsService],
})
export class TransactionsModule {}