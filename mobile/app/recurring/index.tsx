import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';
import {
  recurringTransactionsApi,
  RecurringTransaction,
  RecurringTransactionType,
  RecurringFrequency,
} from '../../src/services/api/recurringTransactions';
import { useRealtimeUpdates } from '../../src/hooks/useRealtimeUpdates';
import { AnimatedPressable } from '../../src/components/AnimatedPressable';
import { haptics } from '../../src/utils/haptics';

const FREQUENCY_LABELS: Record<RecurringFrequency, string> = {
  [RecurringFrequency.WEEKLY]: 'Weekly',
  [RecurringFrequency.BIWEEKLY]: 'Biweekly',
  [RecurringFrequency.MONTHLY]: 'Monthly',
  [RecurringFrequency.QUARTERLY]: 'Quarterly',
  [RecurringFrequency.YEARLY]: 'Yearly',
};

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

type FilterType = 'all' | RecurringTransactionType;

export default function RecurringTransactionsScreen() {
  const { currentWorkspace } = useWorkspace();
  const [items, setItems] = useState<RecurringTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>('all');
  const router = useRouter();

  useEffect(() => {
    if (currentWorkspace) {
      loadRecurringTransactions();
    }
  }, [currentWorkspace, filter]);

  useRealtimeUpdates({
    resourceType: 'recurring_transaction',
    onCreated: (item) => {
      setItems((prev) => [...prev, item]);
    },
    onUpdated: (item) => {
      setItems((prev) => prev.map((i) => (i.id === item.id ? item : i)));
    },
    onDeleted: (data) => {
      setItems((prev) => prev.filter((i) => i.id !== data.id));
    },
  });

  const loadRecurringTransactions = async () => {
    if (!currentWorkspace) return;
    try {
      setLoading(true);
      const type = filter === 'all' ? undefined : filter;
      const data = await recurringTransactionsApi.getAll(currentWorkspace.id, type);
      setItems(data);
    } catch (error) {
      console.error('Error loading recurring transactions:', error);
      Alert.alert('Error', 'Failed to load recurring transactions');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (item: RecurringTransaction) => {
    if (!currentWorkspace) return;
    haptics.selection();
    try {
      await recurringTransactionsApi.toggleActive(currentWorkspace.id, item.id);
    } catch (error) {
      console.error('Error toggling active state:', error);
      Alert.alert('Error', 'Failed to update recurring transaction');
    }
  };

  const formatSchedule = (item: RecurringTransaction): string => {
    const freq = FREQUENCY_LABELS[item.frequency];
    if (item.frequency === RecurringFrequency.WEEKLY || item.frequency === RecurringFrequency.BIWEEKLY) {
      const day = item.dayOfWeek !== null ? DAY_NAMES[item.dayOfWeek] : 'Mon';
      return `${freq} on ${day}`;
    }
    if (item.dayOfMonth) {
      const suffix = getDayOfMonthSuffix(item.dayOfMonth);
      return `${freq} on ${item.dayOfMonth}${suffix}`;
    }
    return freq;
  };

  const getDayOfMonthSuffix = (day: number): string => {
    if (day >= 11 && day <= 13) return 'th';
    switch (day % 10) {
      case 1: return 'st';
      case 2: return 'nd';
      case 3: return 'rd';
      default: return 'th';
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currentWorkspace?.currency || 'EUR',
    }).format(amount);
  };

  const renderItem = ({ item }: { item: RecurringTransaction }) => {
    const isIncome = item.type === RecurringTransactionType.INCOME;
    const bgColor = isIncome ? '#34C75920' : '#FF3B3020';
    const textColor = isIncome ? '#34C759' : '#FF3B30';

    return (
      <AnimatedPressable
        onPress={() => router.push(`/recurring/form?id=${item.id}`)}
        className="mx-4 mb-3 bg-white rounded-xl overflow-hidden"
        style={{ opacity: item.active ? 1 : 0.5 }}
      >
        <View className="flex-row items-center px-4 py-4">
          <View
            className="w-12 h-12 rounded-xl items-center justify-center mr-4"
            style={{ backgroundColor: item.category?.color || bgColor }}
          >
            <Text
              className="text-lg font-bold"
              style={{ color: item.category?.color ? 'white' : textColor }}
            >
              {item.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="text-base text-label font-semibold">{item.name}</Text>
            <Text className="text-sm text-secondaryLabel">{formatSchedule(item)}</Text>
            {item.category && (
              <Text className="text-xs text-tertiaryLabel mt-1">{item.category.name}</Text>
            )}
          </View>
          <View className="items-end">
            <Text
              className="text-base font-semibold"
              style={{ color: textColor }}
            >
              {isIncome ? '+' : '-'}{formatCurrency(Number(item.amount))}
            </Text>
            <TouchableOpacity
              onPress={() => handleToggleActive(item)}
              className="mt-1 px-2 py-1 rounded-full"
              style={{ backgroundColor: item.active ? '#34C75920' : '#8E8E9320' }}
            >
              <Text
                className="text-xs font-medium"
                style={{ color: item.active ? '#34C759' : '#8E8E93' }}
              >
                {item.active ? 'Active' : 'Paused'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </AnimatedPressable>
    );
  };

  const FilterButton = ({ value, label }: { value: FilterType; label: string }) => (
    <TouchableOpacity
      onPress={() => {
        haptics.selection();
        setFilter(value);
      }}
      className="px-4 py-2 rounded-full mr-2"
      style={{
        backgroundColor: filter === value ? '#007AFF' : '#F2F2F7',
      }}
    >
      <Text
        className="font-medium"
        style={{ color: filter === value ? 'white' : '#8E8E93' }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-systemBackground">
      <View className="px-4 py-6 border-b border-systemGray6 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-systemBlue text-lg">Back</Text>
        </TouchableOpacity>
        <Text className="text-xl font-bold text-label">Recurring</Text>
        <AnimatedPressable
          onPress={() => router.push('/recurring/form')}
          className="bg-systemBlue px-4 py-2 rounded-full"
        >
          <Text className="text-white font-semibold">+ Add</Text>
        </AnimatedPressable>
      </View>

      <View className="px-4 py-3 flex-row">
        <FilterButton value="all" label="All" />
        <FilterButton value={RecurringTransactionType.INCOME} label="Income" />
        <FilterButton value={RecurringTransactionType.EXPENSE} label="Expenses" />
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingVertical: 12 }}
          ListEmptyComponent={
            <View className="px-4 py-10 items-center">
              <Text className="text-secondaryLabel text-center">
                No recurring transactions yet
              </Text>
              <Text className="text-secondaryLabel text-center mt-1">
                Add recurring items like rent, salary, or subscriptions
              </Text>
            </View>
          }
          onRefresh={loadRecurringTransactions}
          refreshing={loading}
        />
      )}
    </View>
  );
}
