import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { workspacesApi, Workspace, DashboardStats } from '../services/api/workspaces';

export function useWorkspaces() {
  return useQuery<Workspace[]>({
    queryKey: ['workspaces'],
    queryFn: () => workspacesApi.findAll(),
  });
}

export function useDashboard(workspaceId: string | undefined) {
  return useQuery<DashboardStats>({
    queryKey: ['dashboard', workspaceId],
    queryFn: () => workspacesApi.getDashboard(workspaceId!),
    enabled: !!workspaceId,
  });
}

export function useWorkspaceMutations() {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data: { name: string; currency?: string }) => 
      workspacesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: { name?: string; currency?: string } }) => 
      workspacesApi.update(id, data),
    onSuccess: (updatedWorkspace) => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      queryClient.invalidateQueries({ queryKey: ['workspaces', updatedWorkspace.id] });
    },
  });

  return {
    createWorkspace: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    updateWorkspace: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
  };
}
