import { Injectable, Logger } from '@nestjs/common';
import { Resend } from 'resend';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private resend: Resend | null = null;
  private readonly fromEmail = process.env.EMAIL_FROM || 'onboarding@resend.dev';

  constructor() {
    const apiKey = process.env.RESEND_API_KEY;
    if (apiKey) {
      this.resend = new Resend(apiKey);
    } else {
      this.logger.warn('RESEND_API_KEY not found. Emails will be logged only.');
    }
  }

  async sendInvitationEmail(
    email: string,
    workspaceName: string,
    invitedBy: string,
    token: string,
  ): Promise<void> {
    const baseUrl = process.env.APP_REDIRECT_URL || process.env.CORS_ORIGIN || 'http://localhost:8081';
    const inviteUrl = `${baseUrl}/invitations/${token}`;
    
    if (this.resend) {
      try {
        await this.resend.emails.send({
          from: this.fromEmail,
          to: email,
          subject: `Invitation to join ${workspaceName} on Finance Control`,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
              <h2>You've been invited!</h2>
              <p><strong>${invitedBy}</strong> has invited you to join the workspace <strong>${workspaceName}</strong> on Finance Control.</p>
              <div style="margin: 30px 0;">
                <a href="${inviteUrl}" style="background-color: #007AFF; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Accept Invitation</a>
              </div>
              <p style="color: #666; font-size: 14px;">If the button doesn't work, copy and paste this link into your browser:</p>
              <p style="color: #666; font-size: 12px; word-break: break-all;">${inviteUrl}</p>
            </div>
          `,
        });
        this.logger.log(`📧 Invitation email sent to ${email} via Resend`);
      } catch (error) {
        this.logger.error(`Failed to send invitation email via Resend: ${error.message}`);
      }
    } else {
      // Fallback logging for development without API key
      this.logger.log(`
        📧 [MOCK] Sending Invitation Email:
        To: ${email}
        Workspace: ${workspaceName}
        Invited By: ${invitedBy}
        Link: ${inviteUrl}
      `);
    }
  }

  async sendInvitationAcceptedEmail(
    email: string,
    workspaceName: string,
    newMemberName: string,
  ): Promise<void> {
    if (this.resend) {
      try {
        await this.resend.emails.send({
          from: this.fromEmail,
          to: email,
          subject: `${newMemberName} joined ${workspaceName}`,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
              <h2>New Member Joined!</h2>
              <p><strong>${newMemberName}</strong> has accepted your invitation and joined <strong>${workspaceName}</strong>.</p>
              <p>You can now collaborate on budgets and track expenses together.</p>
            </div>
          `,
        });
        this.logger.log(`📧 Acceptance notification sent to ${email} via Resend`);
      } catch (error) {
        this.logger.error(`Failed to send acceptance email via Resend: ${error.message}`);
      }
    } else {
      // Fallback logging
      this.logger.log(`
        📧 [MOCK] Sending Invitation Accepted Email:
        To: ${email}
        Workspace: ${workspaceName}
        New Member: ${newMemberName} has joined the workspace.
      `);
    }
  }
}