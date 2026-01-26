import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';
import {
  monthlyPlansApi,
  MonthlyPlan,
  MonthlyPlanStatus,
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

const STATUS_LABELS = {
  [MonthlyPlanStatus.DRAFT]: 'Draft',
  [MonthlyPlanStatus.FINALIZED]: 'Ready',
  [MonthlyPlanStatus.IMPORTED]: 'Imported',
};

export default function PlanningScreen() {
  const { currentWorkspace } = useWorkspace();
  const [plans, setPlans] = useState<MonthlyPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  useEffect(() => {
    if (currentWorkspace) {
      loadPlans();
    }
  }, [currentWorkspace]);

  useRealtimeUpdates({
    resourceType: 'monthly_plan',
    onCreated: (plan) => {
      setPlans((prev) => [plan, ...prev]);
    },
    onUpdated: (plan) => {
      setPlans((prev) => prev.map((p) => (p.id === plan.id ? plan : p)));
    },
    onDeleted: (data) => {
      setPlans((prev) => prev.filter((p) => p.id !== data.id));
    },
  });

  const loadPlans = async () => {
    if (!currentWorkspace) return;
    try {
      setLoading(true);
      const data = await monthlyPlansApi.getAll(currentWorkspace.id);
      setPlans(data);
    } catch (error) {
      console.error('Error loading plans:', error);
      Alert.alert('Error', 'Failed to load plans');
    } finally {
      setLoading(false);
    }
  };

  const plansByYearMonth = useMemo(() => {
    const map = new Map<string, MonthlyPlan>();
    plans.forEach((plan) => {
      map.set(`${plan.year}-${plan.month}`, plan);
    });
    return map;
  }, [plans]);

  const handleCreatePlan = async (year: number, month: number) => {
    if (!currentWorkspace) return;
    haptics.medium();
    try {
      const newPlan = await monthlyPlansApi.create(currentWorkspace.id, {
        year,
        month,
      });
      router.push(`/planning/${newPlan.id}`);
    } catch (error: unknown) {
      console.error('Error creating plan:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to create plan';
      if (errorMessage.includes('already exists')) {
        const existingPlan = plansByYearMonth.get(`${year}-${month}`);
        if (existingPlan) {
          router.push(`/planning/${existingPlan.id}`);
        }
      } else {
        Alert.alert('Error', errorMessage);
      }
    }
  };

  const handleOpenPlan = (plan: MonthlyPlan) => {
    haptics.selection();
    router.push(`/planning/${plan.id}`);
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currentWorkspace?.currency || 'EUR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const calculatePlanTotals = (plan: MonthlyPlan) => {
    const totalIncome = plan.plannedIncomes?.reduce(
      (sum, i) => sum + Number(i.amount),
      0,
    ) || 0;
    const totalBudgeted = plan.plannedBudgets?.reduce(
      (sum, b) => sum + Number(b.amount),
      0,
    ) || 0;
    return { totalIncome, totalBudgeted };
  };

  const renderMonthCard = (year: number, month: number) => {
    const key = `${year}-${month}`;
    const plan = plansByYearMonth.get(key);
    const isCurrentMonth = year === currentYear && month === currentMonth;
    const isNextMonth =
      (year === currentYear && month === currentMonth + 1) ||
      (year === currentYear + 1 && month === 1 && currentMonth === 12);

    if (plan) {
      const { totalIncome, totalBudgeted } = calculatePlanTotals(plan);

      return (
        <AnimatedPressable
          key={key}
          onPress={() => handleOpenPlan(plan)}
          className="bg-white rounded-xl p-4 mb-3"
        >
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-lg font-semibold text-label">
              {MONTH_NAMES[month - 1]} {year}
            </Text>
            <View
              className="px-2 py-1 rounded-full"
              style={{ backgroundColor: STATUS_COLORS[plan.status] + '20' }}
            >
              <Text
                className="text-xs font-medium"
                style={{ color: STATUS_COLORS[plan.status] }}
              >
                {STATUS_LABELS[plan.status]}
              </Text>
            </View>
          </View>
          <View className="flex-row justify-between">
            <View>
              <Text className="text-xs text-secondaryLabel">Income</Text>
              <Text className="text-base font-medium text-green-600">
                {formatCurrency(totalIncome)}
              </Text>
            </View>
            <View className="items-end">
              <Text className="text-xs text-secondaryLabel">Budgeted</Text>
              <Text className="text-base font-medium text-label">
                {formatCurrency(totalBudgeted)}
              </Text>
            </View>
          </View>
        </AnimatedPressable>
      );
    }

    return (
      <TouchableOpacity
        key={key}
        onPress={() => handleCreatePlan(year, month)}
        className={`border-2 border-dashed rounded-xl p-4 mb-3 items-center justify-center ${
          isCurrentMonth || isNextMonth
            ? 'border-systemBlue bg-systemBlue/5'
            : 'border-systemGray4'
        }`}
        style={{ minHeight: 80 }}
      >
        <Text
          className={`text-base font-medium ${
            isCurrentMonth || isNextMonth
              ? 'text-systemBlue'
              : 'text-secondaryLabel'
          }`}
        >
          {MONTH_NAMES[month - 1]} {year}
        </Text>
        <Text
          className={`text-sm ${
            isCurrentMonth || isNextMonth
              ? 'text-systemBlue'
              : 'text-tertiaryLabel'
          }`}
        >
          Tap to create plan
        </Text>
      </TouchableOpacity>
    );
  };

  const renderYear = (year: number) => {
    const months = year === currentYear
      ? Array.from({ length: 12 - currentMonth + 2 }, (_, i) => currentMonth + i).filter(m => m <= 12)
      : Array.from({ length: 12 }, (_, i) => i + 1);

    return (
      <View key={year} className="mb-6">
        <Text className="text-xs font-semibold text-systemGray uppercase tracking-wide mb-3 px-1">
          {year}
        </Text>
        {months.map((month) => renderMonthCard(year, month))}
      </View>
    );
  };

  return (
    <View className="flex-1 bg-systemBackground">
      <View className="px-4 py-6 border-b border-systemGray6">
        <Text className="text-3xl font-bold text-label">Planning</Text>
        <Text className="text-secondaryLabel mt-1">
          Plan your monthly budgets ahead
        </Text>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : (
        <ScrollView className="flex-1 px-4 py-4">
          <AnimatedPressable
            onPress={() => router.push('/recurring')}
            className="bg-purple-50 rounded-xl p-4 mb-6 flex-row items-center"
          >
            <View className="w-10 h-10 rounded-full bg-purple-500 items-center justify-center mr-3">
              <Text className="text-white text-lg">R</Text>
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-label">
                Recurring Transactions
              </Text>
              <Text className="text-sm text-secondaryLabel">
                Manage recurring income and expenses
              </Text>
            </View>
            <Text className="text-systemGray text-xl">›</Text>
          </AnimatedPressable>

          {renderYear(currentYear)}
          {currentMonth >= 11 && renderYear(currentYear + 1)}

          <View className="h-20" />
        </ScrollView>
      )}
    </View>
  );
}
