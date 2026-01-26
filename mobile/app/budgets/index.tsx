import React from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';
import { Budget } from '../../src/services/api/budgets';
import { useRealtimeUpdates } from '../../src/hooks/useRealtimeUpdates';
import { useBudgets } from '../../src/hooks/useBudgets';
import { useQueryClient } from '@tanstack/react-query';

export default function BudgetsScreen() {
  const { currentWorkspace } = useWorkspace();
  const queryClient = useQueryClient();
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();

  const handleBack = () => {
    if (from === 'settings') {
      router.replace('/(tabs)/settings');
    } else {
      router.replace('/(tabs)');
    }
  };

  const { data: budgets = [], isLoading, isRefetching, refetch } = useBudgets(currentWorkspace?.id);

  // Real-time updates
  useRealtimeUpdates({
    resourceType: 'budget',
    onCreated: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets', currentWorkspace?.id] });
    },
    onUpdated: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets', currentWorkspace?.id] });
    },
    onDeleted: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets', currentWorkspace?.id] });
    },
  });

  const renderBudgetItem = ({ item }: { item: Budget }) => {
    const percentage = Math.min(Math.round((item.spent / item.amount) * 100), 100);
    const isOver = item.spent > item.amount;
    const remaining = item.amount - item.spent;

    return (
      <TouchableOpacity
        onPress={() => router.push(`/budgets/form?id=${item.id}`)}
        className="px-4 py-4 border-b border-systemGray6 bg-white"
      >
        <View className="flex-row justify-between items-center mb-2">
          <View className="flex-row items-center flex-1">
            <View 
              className="w-10 h-10 rounded-xl items-center justify-center mr-3"
              style={{ backgroundColor: item.color || item.category?.color || '#007AFF' }}
            >
              <Text className="text-white font-bold">{item.name.charAt(0).toUpperCase()}</Text>
            </View>
            <View className="flex-1">
              <Text className="text-lg text-label font-semibold" numberOfLines={1}>{item.name}</Text>
              <Text className="text-sm text-secondaryLabel capitalize">{item.period}</Text>
            </View>
          </View>
          <View className="items-end">
            <Text className={`text-lg font-bold ${isOver ? 'text-systemRed' : 'text-label'}`}>
              ${Number(item.spent).toLocaleString()}
            </Text>
            <Text className="text-xs text-secondaryLabel">of ${Number(item.amount).toLocaleString()}</Text>
          </View>
        </View>

        {/* Progress Bar */}
        <View className="h-2 bg-systemGray6 rounded-full overflow-hidden mb-1">
          <View 
            className={`h-full rounded-full ${isOver ? 'bg-systemRed' : percentage > 80 ? 'bg-systemOrange' : 'bg-systemGreen'}`}
            style={{ width: `${percentage}%` }}
          />
        </View>
        
        <View className="flex-row justify-between">
          <Text className="text-xs text-secondaryLabel">{percentage}% used</Text>
          <Text className={`text-xs ${remaining < 0 ? 'text-systemRed' : 'text-secondaryLabel'}`}>
            {remaining < 0 ? `Over by $${Math.abs(remaining).toLocaleString()}` : `$${remaining.toLocaleString()} left`}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View className="flex-1 bg-systemBackground">
      <View className="px-4 py-6 border-b border-systemGray6 flex-row items-center justify-between">
        <TouchableOpacity onPress={handleBack}>
          <Text className="text-systemBlue text-lg">Back</Text>
        </TouchableOpacity>
        <Text className="text-2xl font-bold text-label">Budgets</Text>
        <View className="flex-row items-center">
          <TouchableOpacity 
            onPress={() => router.push('/budgets/transfer')}
            className="mr-3 bg-systemGray6 px-3 py-2 rounded-full"
          >
            <Text className="text-systemBlue font-semibold">Transfer</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => router.push('/budgets/form')}
            className="bg-systemBlue px-4 py-2 rounded-full"
          >
            <Text className="text-white font-semibold">+ Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      {isLoading && !budgets.length ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : (
        <FlatList
          data={budgets}
          keyExtractor={(item) => item.id}
          renderItem={renderBudgetItem}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor="#007AFF"
            />
          }
          ListEmptyComponent={
            <View className="px-4 py-10 items-center">
              <Text className="text-secondaryLabel">No budgets found</Text>
              <Text className="text-systemBlue mt-2" onPress={() => refetch()}>Tap to retry</Text>
            </View>
          }
        />
      )}
    </View>
  );
}