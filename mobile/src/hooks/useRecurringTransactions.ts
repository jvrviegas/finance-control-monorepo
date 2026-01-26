import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  recurringTransactionsApi,
  RecurringTransaction,
  RecurringTransactionType,
  CreateRecurringTransactionDto,
  UpdateRecurringTransactionDto,
} from '../services/api/recurringTransactions';

export function useRecurringTransactions(
  workspaceId: string | undefined,
  type?: RecurringTransactionType,
  activeOnly?: boolean,
) {
  return useQuery<RecurringTransaction[]>({
    queryKey: ['recurringTransactions', workspaceId, type, activeOnly],
    queryFn: () => recurringTransactionsApi.getAll(workspaceId!, type, activeOnly),
    enabled: !!workspaceId,
  });
}

export function useRecurringTransaction(
  workspaceId: string | undefined,
  id: string | undefined,
) {
  return useQuery<RecurringTransaction>({
    queryKey: ['recurringTransaction', workspaceId, id],
    queryFn: () => recurringTransactionsApi.getOne(workspaceId!, id!),
    enabled: !!workspaceId && !!id,
  });
}

export function useRecurringTransactionMutations(workspaceId: string | undefined) {
  const queryClient = useQueryClient();

  const invalidateQueries = () => {
    queryClient.invalidateQueries({
      queryKey: ['recurringTransactions', workspaceId],
    });
  };

  const createMutation = useMutation({
    mutationFn: (data: CreateRecurringTransactionDto) =>
      recurringTransactionsApi.create(workspaceId!, data),
    onSuccess: invalidateQueries,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateRecurringTransactionDto }) =>
      recurringTransactionsApi.update(workspaceId!, id, data),
    onSuccess: () => {
      invalidateQueries();
      queryClient.invalidateQueries({
        queryKey: ['recurringTransaction', workspaceId],
      });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (id: string) => recurringTransactionsApi.toggleActive(workspaceId!, id),
    onSuccess: () => {
      invalidateQueries();
      queryClient.invalidateQueries({
        queryKey: ['recurringTransaction', workspaceId],
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => recurringTransactionsApi.delete(workspaceId!, id),
    onSuccess: invalidateQueries,
  });

  return {
    createRecurring: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    updateRecurring: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    toggleRecurring: toggleMutation.mutateAsync,
    isToggling: toggleMutation.isPending,
    deleteRecurring: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
