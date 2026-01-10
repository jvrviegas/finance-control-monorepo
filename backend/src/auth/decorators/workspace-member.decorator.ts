import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { WorkspaceMember } from '../../workspace-members/entities/workspace-member.entity';
import { AuthenticatedRequest } from '../interfaces/authenticated-request.interface';

export const CurrentWorkspaceMember = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): WorkspaceMember | undefined => {
    const request = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    return request.workspaceMember;
  },
);
