import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoriesApi, Category, CreateCategoryDto, UpdateCategoryDto } from '../services/api/categories';

export function useCategories(workspaceId: string | undefined) {
  return useQuery<Category[]>({
    queryKey: ['categories', workspaceId],
    queryFn: () => categoriesApi.getAll(workspaceId!),
    enabled: !!workspaceId,
  });
}

export function useCategoryMutations(workspaceId: string | undefined) {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data: CreateCategoryDto) => 
      categoriesApi.create(workspaceId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories', workspaceId] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCategoryDto }) => 
      categoriesApi.update(workspaceId!, id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories', workspaceId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => 
      categoriesApi.delete(workspaceId!, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories', workspaceId] });
    },
  });

  return {
    createCategory: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    updateCategory: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    deleteCategory: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
