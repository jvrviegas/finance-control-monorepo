import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkspaceInvitationsService } from './workspace-invitations.service';
import { WorkspaceInvitationsController, PublicInvitationsController } from './workspace-invitations.controller';
import { WorkspaceInvitation } from './entities/workspace-invitation.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([WorkspaceInvitation]),
    AuthModule,
  ],
  controllers: [WorkspaceInvitationsController, PublicInvitationsController],
  providers: [WorkspaceInvitationsService],
  exports: [WorkspaceInvitationsService],
})
export class WorkspaceInvitationsModule {}