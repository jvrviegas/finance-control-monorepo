import { Request } from 'express';
import { WorkspaceMember } from '../../workspace-members/entities/workspace-member.entity';

export interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    email: string;
  };
  workspaceMember?: WorkspaceMember;
}
