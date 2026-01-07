import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkspaceInvitationsService } from './workspace-invitations.service';
import { WorkspaceInvitationsController, PublicInvitationsController } from './workspace-invitations.controller';
import { WorkspaceInvitation } from './entities/workspace-invitation.entity';
import { AuthModule } from '../auth/auth.module';
import { WorkspacesModule } from '../workspaces/workspaces.module';
import { UsersModule } from '../users/users.module';
import { WorkspaceMembersModule } from '../workspace-members/workspace-members.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([WorkspaceInvitation]),
    AuthModule,
    WorkspacesModule,
    UsersModule,
    WorkspaceMembersModule,
  ],
  controllers: [WorkspaceInvitationsController, PublicInvitationsController],
  providers: [WorkspaceInvitationsService],
  exports: [WorkspaceInvitationsService],
})
export class WorkspaceInvitationsModule {}