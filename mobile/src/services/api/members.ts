import api from './index';
import { WorkspaceRole } from './workspaces';

export interface WorkspaceMember {
  id: string;
  workspaceId: string;
  userId: string;
  user: {
    id: string;
    displayName: string;
    email: string;
    photoUrl?: string;
  };
  role: WorkspaceRole;
  joinedAt: string;
}

export const membersApi = {
  /**
   * Get all members of a workspace
   */
  getAll: async (workspaceId: string): Promise<WorkspaceMember[]> => {
    const response = await api.get(`/workspaces/${workspaceId}/members`);
    return response.data;
  },

  /**
   * Update a member's role
   */
  updateRole: async (workspaceId: string, userId: string, role: WorkspaceRole): Promise<WorkspaceMember> => {
    const response = await api.patch(`/workspaces/${workspaceId}/members/${userId}/role`, { role });
    return response.data;
  },

  /**
   * Remove a member from the workspace
   */
  remove: async (workspaceId: string, userId: string): Promise<void> => {
    await api.delete(`/workspaces/${workspaceId}/members/${userId}`);
  },
};
