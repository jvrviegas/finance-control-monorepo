import { WorkspaceRole } from '../../workspace-members/entities/workspace-member.entity';

export class WorkspaceWithRoleDto {
  id: string;
  name: string;
  currency: string;
  ownerId: string;
  ownerEmail: string;
  userRole: WorkspaceRole;
  createdAt: Date;
  updatedAt: Date;
}
