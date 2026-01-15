import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { budgetsApi, Budget, CreateBudgetDto, UpdateBudgetDto } from '../services/api/budgets';

export function useBudgets(workspaceId: string | undefined) {
  return useQuery<Budget[]>({
    queryKey: ['budgets', workspaceId],
    queryFn: () => budgetsApi.getAll(workspaceId!),
    enabled: !!workspaceId,
  });
}

export function useBudgetMutations(workspaceId: string | undefined) {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data: CreateBudgetDto) => budgetsApi.create(workspaceId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets', workspaceId] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateBudgetDto }) => 
      budgetsApi.update(workspaceId!, id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets', workspaceId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => budgetsApi.delete(workspaceId!, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets', workspaceId] });
    },
  });

  return {
    createBudget: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    updateBudget: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    deleteBudget: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
