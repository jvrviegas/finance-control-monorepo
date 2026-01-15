import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, SectionList, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';
import { Transaction, TransactionType } from '../../src/services/api/transactions';
import { useRealtimeUpdates } from '../../src/hooks/useRealtimeUpdates';
import { useTransactions } from '../../src/hooks/useTransactions';
import { useQueryClient } from '@tanstack/react-query';

export default function TransactionsScreen() {
  const { currentWorkspace } = useWorkspace();
  const queryClient = useQueryClient();
  const router = useRouter();

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isRefetching,
    refetch,
  } = useTransactions(currentWorkspace?.id);

  // Real-time updates
  useRealtimeUpdates({
    resourceType: 'transaction',
    onCreated: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions', currentWorkspace?.id] });
    },
    onUpdated: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions', currentWorkspace?.id] });
    },
    onDeleted: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions', currentWorkspace?.id] });
    },
  });

  const transactions = useMemo(() => {
    return data?.pages.flatMap((page) => page.data) || [];
  }, [data]);

  const sections = useMemo(() => {
    const groups: { title: string; data: Transaction[] }[] = [];
    
    transactions.forEach(transaction => {
      const date = new Date(transaction.date).toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      });
      
      const existingGroup = groups.find(g => g.title === date);
      if (existingGroup) {
        existingGroup.data.push(transaction);
      } else {
        groups.push({ title: date, data: [transaction] });
      }
    });
    
    return groups;
  }, [transactions]);

  const getTransactionIcon = (type: TransactionType) => {
    switch (type) {
      case TransactionType.INCOME: return '💰';
      case TransactionType.EXPENSE: return '💸';
      case TransactionType.TRANSFER: return '↔️';
      default: return '📄';
    }
  };

  const renderTransactionItem = ({ item }: { item: Transaction }) => {
    const isExpense = item.type === TransactionType.EXPENSE;
    const isTransfer = item.type === TransactionType.TRANSFER;
    const color = isExpense ? 'text-systemRed' : isTransfer ? 'text-systemGray' : 'text-systemGreen';
    const prefix = isExpense ? '-' : isTransfer ? '' : '+';

    return (
      <TouchableOpacity
        className="px-4 py-3 bg-white flex-row items-center border-b border-systemGray6"
        onPress={() => { /* Navigate to detail */ }}
      >
        <View className="w-10 h-10 rounded-full bg-systemGray6 items-center justify-center mr-3">
          <Text className="text-xl">{getTransactionIcon(item.type)}</Text>
        </View>
        
        <View className="flex-1">
          <Text className="text-base font-semibold text-label" numberOfLines={1}>
            {item.description}
          </Text>
          <Text className="text-sm text-secondaryLabel">
            {item.category?.name || 'Uncategorized'} • {item.account?.name}
          </Text>
        </View>

        <View className="items-end">
          <Text className={`text-base font-bold ${color}`}>
            {prefix}${item.amount.toLocaleString()}
          </Text>
          {item.status === 'pending' && (
            <Text className="text-xs text-systemOrange">Pending</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  return (
    <View className="flex-1 bg-systemBackground">
      <View className="px-4 py-4 border-b border-systemGray6 flex-row items-center justify-between">
        <Text className="text-2xl font-bold text-label">Transactions</Text>
      </View>

      {isLoading && !transactions.length ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={renderTransactionItem}
          renderSectionHeader={({ section: { title } }) => (
            <View className="px-4 py-2 bg-systemGray6">
              <Text className="text-sm font-semibold text-secondaryLabel uppercase">
                {title}
              </Text>
            </View>
          )}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-20">
              <Text className="text-secondaryLabel text-lg">No transactions yet</Text>
              <Text className="text-systemBlue mt-2" onPress={() => refetch()}>
                Tap to refresh
              </Text>
            </View>
          }
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor="#007AFF"
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextPage ? (
              <View className="py-4">
                <ActivityIndicator size="small" color="#007AFF" />
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
}