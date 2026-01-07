import api from './index';

export interface ActivityLog {
  id: string;
  workspaceId: string;
  userId: string | null;
  user?: {
    id: string;
    displayName: string;
    email: string;
  } | null;
  action: string;
  resourceType: string;
  resourceId: string | null;
  details: any;
  timestamp: string;
}

export const activityLogApi = {
  /**
   * Get activity logs for a workspace
   */
  getAll: async (workspaceId: string): Promise<ActivityLog[]> => {
    const response = await api.get(`/workspaces/${workspaceId}/activity-log`);
    return response.data;
  },
};
