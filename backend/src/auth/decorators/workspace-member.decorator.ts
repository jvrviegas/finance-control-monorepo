import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { WorkspaceMember } from '../../workspace-members/entities/workspace-member.entity';

export const CurrentWorkspaceMember = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): WorkspaceMember => {
    const request = ctx.switchToHttp().getRequest();
    return request.workspaceMember;
  },
);
