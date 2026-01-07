import api from './index';

export enum WorkspaceRole {
  OWNER = 'owner',
  ADMIN = 'admin',
  EDITOR = 'editor',
  VIEWER = 'viewer',
}

export interface Workspace {
  id: string;
  name: string;
  currency: string;
  ownerId: string;
}

export const workspacesApi = {
  findAll: async () => {
    const response = await api.get<Workspace[]>('/workspaces');
    return response.data;
  },

  findOne: async (id: string) => {
    const response = await api.get<Workspace>(`/workspaces/${id}`);
    return response.data;
  },

  create: async (data: { name: string; currency?: string }) => {
    const response = await api.post<Workspace>('/workspaces', data);
    return response.data;
  },

  update: async (id: string, data: { name?: string; currency?: string }) => {
    const response = await api.patch<Workspace>(`/workspaces/${id}`, data);
    return response.data;
  },

  remove: async (id: string) => {
    await api.delete(`/workspaces/${id}`);
  },
};
