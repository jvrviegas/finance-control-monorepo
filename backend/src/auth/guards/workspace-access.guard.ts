import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkspaceMember, WorkspaceRole } from '../../workspace-members/entities/workspace-member.entity';

export const WORKSPACE_ROLES_KEY = 'workspaceRoles';
export const RequireWorkspaceRoles = (...roles: WorkspaceRole[]) =>
  SetMetadata(WORKSPACE_ROLES_KEY, roles);

@Injectable()
export class WorkspaceAccessGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @InjectRepository(WorkspaceMember)
    private workspaceMembersRepository: Repository<WorkspaceMember>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<WorkspaceRole[]>(
      WORKSPACE_ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    
    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // Extract workspace ID from route params or body
    const workspaceId = request.params.id || request.params.workspaceId || request.body.workspaceId;
    
    if (!workspaceId) {
      throw new ForbiddenException('Workspace ID not found in request');
    }

    // Check if user is a member of the workspace
    const member = await this.workspaceMembersRepository.findOne({
      where: {
        workspaceId,
        userId: user.userId,
      },
    });

    if (!member) {
      throw new ForbiddenException('You do not have access to this workspace');
    }

    // If no specific roles required, just being a member is enough
    if (!requiredRoles || requiredRoles.length === 0) {
      request.workspaceMember = member;
      return true;
    }

    // Check if user has one of the required roles
    if (!requiredRoles.includes(member.role)) {
      throw new ForbiddenException(
        `You need one of these roles: ${requiredRoles.join(', ')}`,
      );
    }

    // Attach member info to request for use in controllers
    request.workspaceMember = member;
    return true;
  }
}
