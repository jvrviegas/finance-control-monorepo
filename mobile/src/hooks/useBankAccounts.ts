import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bankAccountsApi, BankAccount, CreateBankAccountDto, UpdateBankAccountDto } from '../services/api/bankAccounts';

export function useBankAccounts(workspaceId: string | undefined) {
  return useQuery<BankAccount[]>({
    queryKey: ['bank-accounts', workspaceId],
    queryFn: () => bankAccountsApi.getAll(workspaceId!),
    enabled: !!workspaceId,
  });
}

export function useBankAccountMutations(workspaceId: string | undefined) {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data: CreateBankAccountDto) => 
      bankAccountsApi.create(workspaceId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bank-accounts', workspaceId] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateBankAccountDto }) => 
      bankAccountsApi.update(workspaceId!, id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bank-accounts', workspaceId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => 
      bankAccountsApi.delete(workspaceId!, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bank-accounts', workspaceId] });
    },
  });

  return {
    createBankAccount: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    updateBankAccount: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    deleteBankAccount: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
