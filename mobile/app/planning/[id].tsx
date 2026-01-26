import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';
import {
  monthlyPlansApi,
  MonthlyPlan,
  MonthlyPlanStatus,
  PlannedBudget,
  PlannedIncome,
} from '../../src/services/api/monthlyPlans';
import { useRealtimeUpdates } from '../../src/hooks/useRealtimeUpdates';
import { AnimatedPressable } from '../../src/components/AnimatedPressable';
import { haptics } from '../../src/utils/haptics';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const STATUS_COLORS = {
  [MonthlyPlanStatus.DRAFT]: '#8E8E93',
  [MonthlyPlanStatus.FINALIZED]: '#007AFF',
  [MonthlyPlanStatus.IMPORTED]: '#34C759',
};

export default function PlanDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { currentWorkspace } = useWorkspace();
  const router = useRouter();

  const [plan, setPlan] = useState<MonthlyPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedBudgets, setExpandedBudgets] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (currentWorkspace && id) {
      loadPlan();
    }
  }, [currentWorkspace, id]);

  useRealtimeUpdates({
    resourceType: 'monthly_plan',
    onUpdated: (updatedPlan) => {
      if (updatedPlan.id === id) {
        setPlan(updatedPlan);
      }
    },
  });

  const loadPlan = async () => {
    if (!currentWorkspace || !id) return;
    try {
      setLoading(true);
      const data = await monthlyPlansApi.getById(currentWorkspace.id, id);
      setPlan(data);
    } catch (error) {
      console.error('Error loading plan:', error);
      Alert.alert('Error', 'Failed to load plan');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handlePopulateFromRecurring = async () => {
    if (!currentWorkspace || !id) return;
    haptics.medium();
    try {
      const updated = await monthlyPlansApi.populateFromRecurring(
        currentWorkspace.id,
        id,
      );
      setPlan(updated);
      Alert.alert('Success', 'Plan populated from recurring transactions');
    } catch (error) {
      console.error('Error populating:', error);
      Alert.alert('Error', 'Failed to populate from recurring');
    }
  };

  const handleCopyFromPrevious = async () => {
    if (!currentWorkspace || !plan) return;

    // Find previous month's plan
    let prevYear = plan.year;
    let prevMonth = plan.month - 1;
    if (prevMonth < 1) {
      prevMonth = 12;
      prevYear -= 1;
    }

    haptics.medium();
    try {
      const allPlans = await monthlyPlansApi.getAll(currentWorkspace.id);
      const prevPlan = allPlans.find(
        (p) => p.year === prevYear && p.month === prevMonth,
      );

      if (!prevPlan) {
        Alert.alert(
          'No Previous Plan',
          `No plan found for ${MONTH_NAMES[prevMonth - 1]} ${prevYear}`,
        );
        return;
      }

      const updated = await monthlyPlansApi.copyFrom(
        currentWorkspace.id,
        plan.id,
        prevPlan.id,
      );
      setPlan(updated);
      Alert.alert('Success', 'Plan copied from previous month');
    } catch (error) {
      console.error('Error copying:', error);
      Alert.alert('Error', 'Failed to copy from previous month');
    }
  };

  const toggleBudgetExpanded = (budgetId: string) => {
    haptics.selection();
    setExpandedBudgets((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(budgetId)) {
        newSet.delete(budgetId);
      } else {
        newSet.add(budgetId);
      }
      return newSet;
    });
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currentWorkspace?.currency || 'EUR',
    }).format(amount);
  };

  if (loading || !plan) {
    return (
      <View className="flex-1 items-center justify-center bg-systemBackground">
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  const totalIncome = plan.plannedIncomes?.reduce(
    (sum, i) => sum + Number(i.amount),
    0,
  ) || 0;

  const totalBudgeted = plan.plannedBudgets?.reduce(
    (sum, b) => sum + Number(b.amount),
    0,
  ) || 0;

  const leftover = totalIncome - totalBudgeted;
  const budgetedPercentage = totalIncome > 0
    ? Math.round((totalBudgeted / totalIncome) * 100)
    : 0;

  const isDraft = plan.status === MonthlyPlanStatus.DRAFT;

  return (
    <View className="flex-1 bg-systemBackground">
      <View className="px-4 py-4 border-b border-systemGray6 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-systemBlue text-lg">Back</Text>
        </TouchableOpacity>
        <View className="items-center">
          <Text className="text-xl font-bold text-label">
            {MONTH_NAMES[plan.month - 1]} {plan.year}
          </Text>
          <View
            className="px-2 py-0.5 rounded-full mt-1"
            style={{ backgroundColor: STATUS_COLORS[plan.status] + '20' }}
          >
            <Text
              className="text-xs font-medium"
              style={{ color: STATUS_COLORS[plan.status] }}
            >
              {plan.status.charAt(0).toUpperCase() + plan.status.slice(1)}
            </Text>
          </View>
        </View>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView className="flex-1">
        {/* Summary Cards */}
        <View className="px-4 py-4 flex-row">
          <View className="flex-1 bg-green-50 rounded-xl p-4 mr-2">
            <Text className="text-xs text-green-700 font-medium">Income</Text>
            <Text className="text-xl font-bold text-green-700">
              {formatCurrency(totalIncome)}
            </Text>
          </View>
          <View className="flex-1 bg-blue-50 rounded-xl p-4 ml-2">
            <Text className="text-xs text-blue-700 font-medium">
              Budgeted ({budgetedPercentage}%)
            </Text>
            <Text className="text-xl font-bold text-blue-700">
              {formatCurrency(totalBudgeted)}
            </Text>
          </View>
        </View>

        <View className="px-4 mb-4">
          <View
            className={`rounded-xl p-4 ${
              leftover >= 0 ? 'bg-gray-50' : 'bg-red-50'
            }`}
          >
            <Text
              className={`text-xs font-medium ${
                leftover >= 0 ? 'text-gray-600' : 'text-red-600'
              }`}
            >
              {leftover >= 0 ? 'Leftover' : 'Over Budget'}
            </Text>
            <Text
              className={`text-xl font-bold ${
                leftover >= 0 ? 'text-gray-700' : 'text-red-600'
              }`}
            >
              {formatCurrency(Math.abs(leftover))}
            </Text>
          </View>
        </View>

        {/* Quick Actions */}
        {isDraft && (
          <View className="px-4 mb-4 flex-row">
            <AnimatedPressable
              onPress={handlePopulateFromRecurring}
              className="flex-1 bg-purple-100 rounded-xl p-3 mr-2 items-center"
            >
              <Text className="text-purple-700 font-medium text-sm">
                From Recurring
              </Text>
            </AnimatedPressable>
            <AnimatedPressable
              onPress={handleCopyFromPrevious}
              className="flex-1 bg-blue-100 rounded-xl p-3 ml-2 items-center"
            >
              <Text className="text-blue-700 font-medium text-sm">
                Copy Previous
              </Text>
            </AnimatedPressable>
          </View>
        )}

        {/* Income Section */}
        <View className="px-4 mb-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-xs font-semibold text-systemGray uppercase tracking-wide">
              Income Sources
            </Text>
            {isDraft && (
              <TouchableOpacity
                onPress={() =>
                  router.push(`/planning/${id}/income?action=add`)
                }
              >
                <Text className="text-systemBlue text-sm font-medium">+ Add</Text>
              </TouchableOpacity>
            )}
          </View>
          {plan.plannedIncomes && plan.plannedIncomes.length > 0 ? (
            plan.plannedIncomes.map((income) => (
              <AnimatedPressable
                key={income.id}
                onPress={() =>
                  router.push(`/planning/${id}/income?incomeId=${income.id}`)
                }
                className="bg-white rounded-xl p-4 mb-2 flex-row items-center justify-between"
              >
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 rounded-full bg-green-100 items-center justify-center mr-3">
                    <Text className="text-green-600 font-bold">
                      {income.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-base font-medium text-label">
                      {income.name}
                    </Text>
                    {income.expectedDayOfMonth && (
                      <Text className="text-xs text-secondaryLabel">
                        Expected on {income.expectedDayOfMonth}th
                      </Text>
                    )}
                  </View>
                </View>
                <Text className="text-base font-semibold text-green-600">
                  {formatCurrency(Number(income.amount))}
                </Text>
              </AnimatedPressable>
            ))
          ) : (
            <View className="bg-white rounded-xl p-4 items-center">
              <Text className="text-secondaryLabel">No income sources yet</Text>
            </View>
          )}
        </View>

        {/* Budget Section */}
        <View className="px-4 mb-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-xs font-semibold text-systemGray uppercase tracking-wide">
              Budget Categories
            </Text>
            {isDraft && (
              <TouchableOpacity
                onPress={() =>
                  router.push(`/planning/${id}/budget?action=add`)
                }
              >
                <Text className="text-systemBlue text-sm font-medium">+ Add</Text>
              </TouchableOpacity>
            )}
          </View>
          {plan.plannedBudgets && plan.plannedBudgets.length > 0 ? (
            plan.plannedBudgets.map((budget) => {
              const isExpanded = expandedBudgets.has(budget.id);
              const weeklyAmount = budget.weeklyBreakdown
                ? Number(budget.amount) / budget.weeksInMonth
                : null;

              return (
                <View key={budget.id} className="mb-2">
                  <AnimatedPressable
                    onPress={() => toggleBudgetExpanded(budget.id)}
                    className="bg-white rounded-xl p-4"
                  >
                    <View className="flex-row items-center justify-between">
                      <View className="flex-row items-center flex-1">
                        <View
                          className="w-10 h-10 rounded-full items-center justify-center mr-3"
                          style={{
                            backgroundColor: budget.color || '#007AFF',
                          }}
                        >
                          <Text className="text-white font-bold">
                            {budget.name.charAt(0).toUpperCase()}
                          </Text>
                        </View>
                        <View className="flex-1">
                          <Text className="text-base font-medium text-label">
                            {budget.name}
                          </Text>
                          {weeklyAmount && (
                            <Text className="text-xs text-secondaryLabel">
                              {formatCurrency(weeklyAmount)}/week
                            </Text>
                          )}
                        </View>
                      </View>
                      <View className="flex-row items-center">
                        <Text className="text-base font-semibold text-label mr-2">
                          {formatCurrency(Number(budget.amount))}
                        </Text>
                        <Text className="text-systemGray">
                          {isExpanded ? '▼' : '▶'}
                        </Text>
                      </View>
                    </View>
                  </AnimatedPressable>

                  {isExpanded && (
                    <View className="bg-gray-50 rounded-b-xl -mt-2 pt-4 px-4 pb-2">
                      {budget.lineItems && budget.lineItems.length > 0 ? (
                        budget.lineItems.map((item) => (
                          <AnimatedPressable
                            key={item.id}
                            onPress={() =>
                              router.push(
                                `/planning/${id}/lineitem?budgetId=${budget.id}&itemId=${item.id}`,
                              )
                            }
                            className="flex-row items-center justify-between py-2 border-b border-gray-200"
                          >
                            <Text className="text-sm text-label">
                              {item.name}
                            </Text>
                            <Text className="text-sm text-secondaryLabel">
                              {formatCurrency(Number(item.amount))}
                            </Text>
                          </AnimatedPressable>
                        ))
                      ) : (
                        <Text className="text-sm text-secondaryLabel py-2">
                          No line items
                        </Text>
                      )}
                      {isDraft && (
                        <TouchableOpacity
                          onPress={() =>
                            router.push(
                              `/planning/${id}/lineitem?budgetId=${budget.id}&action=add`,
                            )
                          }
                          className="py-2"
                        >
                          <Text className="text-systemBlue text-sm">
                            + Add line item
                          </Text>
                        </TouchableOpacity>
                      )}
                      {isDraft && (
                        <TouchableOpacity
                          onPress={() =>
                            router.push(
                              `/planning/${id}/budget?budgetId=${budget.id}`,
                            )
                          }
                          className="py-2"
                        >
                          <Text className="text-systemBlue text-sm">
                            Edit budget
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                </View>
              );
            })
          ) : (
            <View className="bg-white rounded-xl p-4 items-center">
              <Text className="text-secondaryLabel">No budgets yet</Text>
            </View>
          )}
        </View>

        <View className="h-20" />
      </ScrollView>
    </View>
  );
}
