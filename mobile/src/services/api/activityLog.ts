import api from './index';
import { PaginatedResponse, PaginationParams } from './types';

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
   * Get activity logs for a workspace (paginated)
   */
  getAll: async (
    workspaceId: string,
    params?: PaginationParams,
  ): Promise<PaginatedResponse<ActivityLog>> => {
    const response = await api.get(`/workspaces/${workspaceId}/activity-log`, { params });
    return response.data;
  },
};