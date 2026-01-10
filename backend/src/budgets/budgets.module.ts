import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BudgetsService } from './budgets.service';
import { BudgetsController } from './budgets.controller';
import { Budget } from './entities/budget.entity';
import { AuthModule } from '../auth/auth.module';
import { WorkspaceMembersModule } from '../workspace-members/workspace-members.module';
import { WebsocketModule } from '../websocket/websocket.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Budget]),
    forwardRef(() => AuthModule),
    WorkspaceMembersModule,
    forwardRef(() => WebsocketModule),
  ],
  controllers: [BudgetsController],
  providers: [BudgetsService],
  exports: [BudgetsService],
})
export class BudgetsModule {}