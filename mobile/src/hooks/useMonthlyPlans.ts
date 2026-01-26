import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  monthlyPlansApi,
  MonthlyPlan,
  PlanSummary,
  CreateMonthlyPlanDto,
  UpdateMonthlyPlanDto,
  CreatePlannedBudgetDto,
  UpdatePlannedBudgetDto,
  CreateBudgetLineItemDto,
  UpdateBudgetLineItemDto,
  CreatePlannedIncomeDto,
  UpdatePlannedIncomeDto,
} from '../services/api/monthlyPlans';

export function useMonthlyPlans(workspaceId: string | undefined) {
  return useQuery<MonthlyPlan[]>({
    queryKey: ['monthlyPlans', workspaceId],
    queryFn: () => monthlyPlansApi.getAll(workspaceId!),
    enabled: !!workspaceId,
  });
}

export function useMonthlyPlanByMonth(
  workspaceId: string | undefined,
  year: number,
  month: number,
) {
  return useQuery<MonthlyPlan>({
    queryKey: ['monthlyPlan', workspaceId, year, month],
    queryFn: () => monthlyPlansApi.getByMonth(workspaceId!, year, month),
    enabled: !!workspaceId,
    retry: false,
  });
}

export function useMonthlyPlan(
  workspaceId: string | undefined,
  planId: string | undefined,
) {
  return useQuery<MonthlyPlan>({
    queryKey: ['monthlyPlan', workspaceId, planId],
    queryFn: () => monthlyPlansApi.getById(workspaceId!, planId!),
    enabled: !!workspaceId && !!planId,
  });
}

export function usePlanSummary(
  workspaceId: string | undefined,
  planId: string | undefined,
) {
  return useQuery<PlanSummary>({
    queryKey: ['planSummary', workspaceId, planId],
    queryFn: () => monthlyPlansApi.getSummary(workspaceId!, planId!),
    enabled: !!workspaceId && !!planId,
  });
}

export function useMonthlyPlanMutations(workspaceId: string | undefined) {
  const queryClient = useQueryClient();

  const invalidateQueries = () => {
    queryClient.invalidateQueries({ queryKey: ['monthlyPlans', workspaceId] });
    queryClient.invalidateQueries({ queryKey: ['monthlyPlan', workspaceId] });
    queryClient.invalidateQueries({ queryKey: ['planSummary', workspaceId] });
  };

  const createPlanMutation = useMutation({
    mutationFn: (data: CreateMonthlyPlanDto) =>
      monthlyPlansApi.create(workspaceId!, data),
    onSuccess: invalidateQueries,
  });

  const updatePlanMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateMonthlyPlanDto }) =>
      monthlyPlansApi.update(workspaceId!, id, data),
    onSuccess: invalidateQueries,
  });

  const deletePlanMutation = useMutation({
    mutationFn: (id: string) => monthlyPlansApi.delete(workspaceId!, id),
    onSuccess: invalidateQueries,
  });

  const copyFromMutation = useMutation({
    mutationFn: ({
      targetPlanId,
      sourcePlanId,
    }: {
      targetPlanId: string;
      sourcePlanId: string;
    }) => monthlyPlansApi.copyFrom(workspaceId!, targetPlanId, sourcePlanId),
    onSuccess: invalidateQueries,
  });

  const populateFromRecurringMutation = useMutation({
    mutationFn: (planId: string) =>
      monthlyPlansApi.populateFromRecurring(workspaceId!, planId),
    onSuccess: invalidateQueries,
  });

  return {
    createPlan: createPlanMutation.mutateAsync,
    isCreatingPlan: createPlanMutation.isPending,
    updatePlan: updatePlanMutation.mutateAsync,
    isUpdatingPlan: updatePlanMutation.isPending,
    deletePlan: deletePlanMutation.mutateAsync,
    isDeletingPlan: deletePlanMutation.isPending,
    copyFrom: copyFromMutation.mutateAsync,
    isCopying: copyFromMutation.isPending,
    populateFromRecurring: populateFromRecurringMutation.mutateAsync,
    isPopulating: populateFromRecurringMutation.isPending,
  };
}

export function usePlannedBudgetMutations(
  workspaceId: string | undefined,
  planId: string | undefined,
) {
  const queryClient = useQueryClient();

  const invalidateQueries = () => {
    queryClient.invalidateQueries({ queryKey: ['monthlyPlan', workspaceId] });
    queryClient.invalidateQueries({ queryKey: ['planSummary', workspaceId] });
  };

  const createBudgetMutation = useMutation({
    mutationFn: (data: CreatePlannedBudgetDto) =>
      monthlyPlansApi.createBudget(workspaceId!, planId!, data),
    onSuccess: invalidateQueries,
  });

  const updateBudgetMutation = useMutation({
    mutationFn: ({
      budgetId,
      data,
    }: {
      budgetId: string;
      data: UpdatePlannedBudgetDto;
    }) => monthlyPlansApi.updateBudget(workspaceId!, planId!, budgetId, data),
    onSuccess: invalidateQueries,
  });

  const deleteBudgetMutation = useMutation({
    mutationFn: (budgetId: string) =>
      monthlyPlansApi.deleteBudget(workspaceId!, planId!, budgetId),
    onSuccess: invalidateQueries,
  });

  return {
    createBudget: createBudgetMutation.mutateAsync,
    isCreatingBudget: createBudgetMutation.isPending,
    updateBudget: updateBudgetMutation.mutateAsync,
    isUpdatingBudget: updateBudgetMutation.isPending,
    deleteBudget: deleteBudgetMutation.mutateAsync,
    isDeletingBudget: deleteBudgetMutation.isPending,
  };
}

export function useLineItemMutations(
  workspaceId: string | undefined,
  planId: string | undefined,
  budgetId: string | undefined,
) {
  const queryClient = useQueryClient();

  const invalidateQueries = () => {
    queryClient.invalidateQueries({ queryKey: ['monthlyPlan', workspaceId] });
    queryClient.invalidateQueries({ queryKey: ['planSummary', workspaceId] });
  };

  const createItemMutation = useMutation({
    mutationFn: (data: CreateBudgetLineItemDto) =>
      monthlyPlansApi.createLineItem(workspaceId!, planId!, budgetId!, data),
    onSuccess: invalidateQueries,
  });

  const updateItemMutation = useMutation({
    mutationFn: ({
      itemId,
      data,
    }: {
      itemId: string;
      data: UpdateBudgetLineItemDto;
    }) =>
      monthlyPlansApi.updateLineItem(
        workspaceId!,
        planId!,
        budgetId!,
        itemId,
        data,
      ),
    onSuccess: invalidateQueries,
  });

  const deleteItemMutation = useMutation({
    mutationFn: (itemId: string) =>
      monthlyPlansApi.deleteLineItem(workspaceId!, planId!, budgetId!, itemId),
    onSuccess: invalidateQueries,
  });

  return {
    createItem: createItemMutation.mutateAsync,
    isCreatingItem: createItemMutation.isPending,
    updateItem: updateItemMutation.mutateAsync,
    isUpdatingItem: updateItemMutation.isPending,
    deleteItem: deleteItemMutation.mutateAsync,
    isDeletingItem: deleteItemMutation.isPending,
  };
}

export function usePlannedIncomeMutations(
  workspaceId: string | undefined,
  planId: string | undefined,
) {
  const queryClient = useQueryClient();

  const invalidateQueries = () => {
    queryClient.invalidateQueries({ queryKey: ['monthlyPlan', workspaceId] });
    queryClient.invalidateQueries({ queryKey: ['planSummary', workspaceId] });
  };

  const createIncomeMutation = useMutation({
    mutationFn: (data: CreatePlannedIncomeDto) =>
      monthlyPlansApi.createIncome(workspaceId!, planId!, data),
    onSuccess: invalidateQueries,
  });

  const updateIncomeMutation = useMutation({
    mutationFn: ({
      incomeId,
      data,
    }: {
      incomeId: string;
      data: UpdatePlannedIncomeDto;
    }) => monthlyPlansApi.updateIncome(workspaceId!, planId!, incomeId, data),
    onSuccess: invalidateQueries,
  });

  const deleteIncomeMutation = useMutation({
    mutationFn: (incomeId: string) =>
      monthlyPlansApi.deleteIncome(workspaceId!, planId!, incomeId),
    onSuccess: invalidateQueries,
  });

  return {
    createIncome: createIncomeMutation.mutateAsync,
    isCreatingIncome: createIncomeMutation.isPending,
    updateIncome: updateIncomeMutation.mutateAsync,
    isUpdatingIncome: updateIncomeMutation.isPending,
    deleteIncome: deleteIncomeMutation.mutateAsync,
    isDeletingIncome: deleteIncomeMutation.isPending,
  };
}
