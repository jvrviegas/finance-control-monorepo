import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, SectionList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';
import { Transaction, transactionsApi, TransactionType } from '../../src/services/api/transactions';
import { useRealtimeUpdates } from '../../src/hooks/useRealtimeUpdates';

export default function TransactionsScreen() {
  const { currentWorkspace } = useWorkspace();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (currentWorkspace) {
      loadTransactions();
    }
  }, [currentWorkspace]);

  // Real-time updates
  useRealtimeUpdates({
    resourceType: 'transaction',
    onCreated: (transaction) => {
      console.log('📡 New transaction created:', transaction.description);
      setTransactions((prev) => [transaction, ...prev]);
    },
    onUpdated: (transaction) => {
      console.log('📡 Transaction updated:', transaction.description);
      setTransactions((prev) => prev.map((t) => (t.id === transaction.id ? transaction : t)));
    },
    onDeleted: (data) => {
      console.log('📡 Transaction deleted:', data.id);
      setTransactions((prev) => prev.filter((t) => t.id !== data.id));
    },
  });

  const loadTransactions = async () => {
    if (!currentWorkspace) return;
    try {
      setLoading(true);
      const data = await transactionsApi.getAll(currentWorkspace.id);
      setTransactions(data);
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const groupTransactionsByDate = (transactions: Transaction[]) => {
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
  };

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

  return (
    <SafeAreaView className="flex-1 bg-systemBackground">
      <View className="px-4 py-4 border-b border-systemGray6 flex-row items-center justify-between">
        <Text className="text-2xl font-bold text-label">Transactions</Text>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : (
        <SectionList
          sections={groupTransactionsByDate(transactions)}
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
              <Text className="text-systemBlue mt-2" onPress={loadTransactions}>
                Tap to refresh
              </Text>
            </View>
          }
          onRefresh={loadTransactions}
          refreshing={loading}
        />
      )}
    </SafeAreaView>
  );
}
