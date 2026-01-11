import api from './index';
import { WorkspaceRole } from './workspaces';

export enum InvitationStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  DECLINED = 'declined',
  EXPIRED = 'expired',
}

export interface WorkspaceInvitation {
  id: string;
  workspaceId: string;
  email: string;
  role: WorkspaceRole;
  invitedById: string;
  token: string;
  expiresAt: string;
  status: InvitationStatus;
  createdAt: string;
  // Relations (populated in some endpoints)
  workspace?: {
    id: string;
    name: string;
  };
  invitedBy?: {
    id: string;
    displayName: string;
    email: string;
  };
}

export const invitationsApi = {
  /**
   * Get all invitations for a workspace
   */
  getAll: async (workspaceId: string): Promise<WorkspaceInvitation[]> => {
    const response = await api.get(`/workspaces/${workspaceId}/invitations`);
    return response.data;
  },

  /**
   * Create a new invitation
   */
  create: async (workspaceId: string, data: { email: string; role: WorkspaceRole }): Promise<WorkspaceInvitation> => {
    const response = await api.post(`/workspaces/${workspaceId}/invitations`, data);
    return response.data;
  },

  /**
   * Remove/Cancel an invitation
   */
  remove: async (workspaceId: string, id: string): Promise<void> => {
    await api.delete(`/workspaces/${workspaceId}/invitations/${id}`);
  },

  /**
   * Find invitation by token (public)
   */
  getByToken: async (token: string): Promise<WorkspaceInvitation> => {
    const response = await api.get(`/invitations/${token}`);
    return response.data;
  },

  /**
   * Accept an invitation
   */
  accept: async (token: string): Promise<void> => {
    await api.post(`/invitations/${token}/accept`);
  },
};
