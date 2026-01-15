import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { transactionsApi, Transaction, CreateTransactionDto, UpdateTransactionDto } from '../services/api/transactions';
import { PaginatedResponse } from '../services/api/types';

export function useTransactions(workspaceId: string | undefined) {
  return useInfiniteQuery<PaginatedResponse<Transaction>>({
    queryKey: ['transactions', workspaceId],
    queryFn: ({ pageParam = 1 }) => 
      transactionsApi.getAll(workspaceId!, { page: pageParam as number, limit: 20 }),
    getNextPageParam: (lastPage) => 
      lastPage.meta.currentPage < lastPage.meta.totalPages 
        ? lastPage.meta.currentPage + 1 
        : undefined,
    enabled: !!workspaceId,
    initialPageParam: 1,
  });
}

export function useTransactionMutations(workspaceId: string | undefined) {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data: CreateTransactionDto) => 
      transactionsApi.create(workspaceId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions', workspaceId] });
      // Also invalidate bank accounts and budgets as they are affected by transactions
      queryClient.invalidateQueries({ queryKey: ['bank-accounts', workspaceId] });
      queryClient.invalidateQueries({ queryKey: ['budgets', workspaceId] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTransactionDto }) => 
      transactionsApi.update(workspaceId!, id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions', workspaceId] });
      queryClient.invalidateQueries({ queryKey: ['bank-accounts', workspaceId] });
      queryClient.invalidateQueries({ queryKey: ['budgets', workspaceId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => 
      transactionsApi.delete(workspaceId!, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions', workspaceId] });
      queryClient.invalidateQueries({ queryKey: ['bank-accounts', workspaceId] });
      queryClient.invalidateQueries({ queryKey: ['budgets', workspaceId] });
    },
  });

  return {
    createTransaction: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    updateTransaction: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    deleteTransaction: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
