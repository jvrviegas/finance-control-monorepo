import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { WorkspacesModule } from './workspaces/workspaces.module';
import { WorkspaceMembersModule } from './workspace-members/workspace-members.module';
import { BankAccountsModule } from './bank-accounts/bank-accounts.module';
import { CategoriesModule } from './categories/categories.module';
import { BudgetsModule } from './budgets/budgets.module';
import { TransactionsModule } from './transactions/transactions.module';
import { WorkspaceInvitationsModule } from './workspace-invitations/workspace-invitations.module';
import { NotificationsModule } from './notifications/notifications.module';
import { ActivityLogModule } from './activity-log/activity-log.module';
import { WebsocketModule } from './websocket/websocket.module';
import { RecurringTransactionsModule } from './recurring-transactions/recurring-transactions.module';
import { MonthlyPlansModule } from './monthly-plans/monthly-plans.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Database
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_DATABASE || 'finance_control',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: process.env.NODE_ENV === 'development',
      logging: process.env.NODE_ENV === 'development',
    }),

    // Modules
    AuthModule,
    UsersModule,
    WorkspacesModule,
    WorkspaceMembersModule,
    BankAccountsModule,
    CategoriesModule,
    BudgetsModule,
    TransactionsModule,
    WorkspaceInvitationsModule,
    NotificationsModule,
    ActivityLogModule,
    WebsocketModule,
    RecurringTransactionsModule,
    MonthlyPlansModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
