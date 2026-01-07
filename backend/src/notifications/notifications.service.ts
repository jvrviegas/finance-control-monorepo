import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  async sendInvitationEmail(
    email: string,
    workspaceName: string,
    invitedBy: string,
    token: string,
  ): Promise<void> {
    const inviteUrl = `${process.env.CORS_ORIGIN}/invitations/${token}`;
    
    this.logger.log(`
      📧 Sending Invitation Email:
      To: ${email}
      Workspace: ${workspaceName}
      Invited By: ${invitedBy}
      Link: ${inviteUrl}
    `);

    // In a real app, you would use something like @nestjs-modules/mailer or SendGrid
  }

  async sendInvitationAcceptedEmail(
    email: string,
    workspaceName: string,
    newMemberName: string,
  ): Promise<void> {
    this.logger.log(`
      📧 Sending Invitation Accepted Email:
      To: ${email}
      Workspace: ${workspaceName}
      New Member: ${newMemberName} has joined the workspace.
    `);
  }
}