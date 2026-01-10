import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/contexts/AuthContext';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';
import { DashboardStats, workspacesApi } from '../../src/services/api/workspaces';
import { AccountType } from '../../src/services/api/bankAccounts';
import { TransactionType } from '../../src/services/api/transactions';

const ACCOUNT_TYPE_ICONS: Record<AccountType, string> = {
  [AccountType.CHECKING]: '🏦',
  [AccountType.SAVINGS]: '💰',
  [AccountType.CREDIT_CARD]: '💳',
  [AccountType.CASH]: '💵',
  [AccountType.INVESTMENT]: '📈',
  [AccountType.OTHER]: '📁',
};

export default function DashboardScreen() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = async () => {
    if (!isAuthenticated || !currentWorkspace) {
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const data = await workspacesApi.getDashboard(currentWorkspace.id);
      setStats(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard');
      console.error('Error loading dashboard:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!authLoading && isAuthenticated && currentWorkspace) {
      loadDashboard();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, currentWorkspace]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboard();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currentWorkspace?.currency || 'USD',
    }).format(amount);
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50 px-8">
        <Text className="text-xl font-bold text-gray-900 mb-2">Error</Text>
        <Text className="text-gray-500 text-center mb-6">{error}</Text>
        <TouchableOpacity
          className="bg-blue-500 px-6 py-3 rounded-full"
          onPress={loadDashboard}
        >
          <Text className="text-white font-semibold">Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!stats) return null;

  return (
    <View className="flex-1 bg-gray-50">
      <View className="px-4 py-4 border-b border-gray-200 bg-white flex-row items-center justify-between">
        <Text className="text-2xl font-bold text-label">Dashboard</Text>
        <TouchableOpacity
          onPress={() => router.push('/accounts/form')}
          className="bg-systemBlue px-4 py-2 rounded-full"
        >
          <Text className="text-white font-semibold">+ Add Account</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#007AFF" />
        }
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        {/* Balance Overview */}
        <View className="p-4">
          <View className="bg-blue-500 rounded-3xl p-6 shadow-lg">
            <Text className="text-white text-sm font-medium opacity-90 mb-1">Total Balance</Text>
            <Text className="text-white text-4xl font-bold mb-6">{formatCurrency(stats.totalBalance)}</Text>

            <View className="flex-row">
              <View className="flex-1">
                <Text className="text-white text-xs opacity-75 mb-1">Income (This Month)</Text>
                <Text className="text-white text-lg font-semibold">+{formatCurrency(stats.totalIncome)}</Text>
              </View>
              <View className="flex-1">
                <Text className="text-white text-xs opacity-75 mb-1">Expense (This Month)</Text>
                <Text className="text-white text-lg font-semibold">-{formatCurrency(stats.totalExpenses)}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Accounts */}
        <View className="mb-6">
          <View className="flex-row items-center justify-between px-4 mb-3">
            <Text className="text-lg font-bold text-gray-900">Accounts</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/settings')}>
              {/* TODO: Add a dedicated accounts list screen if needed, currently reusing Settings flow or maybe just list all here */}
              <Text className="text-blue-500 text-sm">See All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 2, gap: 12 }}>
            {stats.accounts.map((account) => (
              <TouchableOpacity
                key={account.id}
                onPress={() => router.push(`/accounts/${account.id}`)}
                className="bg-white p-4 rounded-2xl w-40 shadow-sm border border-gray-100"
              >
                <View className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center mb-3">
                  <Text className="text-xl">{ACCOUNT_TYPE_ICONS[account.type] || '💰'}</Text>
                </View>
                <Text className="text-gray-900 font-semibold mb-1" numberOfLines={1}>{account.name}</Text>
                <Text className="text-gray-500 text-xs mb-2">{formatCurrency(Number(account.balance))}</Text>
              </TouchableOpacity>
            ))}
            {stats.accounts.length === 0 && (
              <Text className="text-gray-500 italic">No accounts yet</Text>
            )}
          </ScrollView>
        </View>

        {/* Budgets */}
        <View className="mb-6">
          <View className="flex-row items-center justify-between px-4 mb-3">
            <Text className="text-lg font-bold text-gray-900">Budgets</Text>
            <TouchableOpacity onPress={() => router.push('/budgets')}>
              <Text className="text-blue-500 text-sm">See All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}>
            {stats.budgets.map((budget) => {
              const percentage = Math.min(Math.round((budget.spent / budget.amount) * 100), 100);
              const color = budget.color || '#007AFF';
              return (
                <TouchableOpacity
                  key={budget.id}
                  onPress={() => router.push(`/budgets/form?id=${budget.id}`)}
                  className="bg-white p-4 rounded-2xl w-48 shadow-sm border border-gray-100"
                >
                  <View className="flex-row justify-between items-center mb-2">
                    <Text className="text-gray-900 font-semibold flex-1 mr-2" numberOfLines={1}>{budget.name}</Text>
                    <Text className="text-xs text-gray-500">{percentage}%</Text>
                  </View>
                  <View className="h-2 bg-gray-100 rounded-full overflow-hidden mb-2">
                    <View style={{ width: `${percentage}%`, backgroundColor: color }} className="h-full rounded-full" />
                  </View>
                  <Text className="text-xs text-gray-500">
                    ${budget.spent.toLocaleString()} of ${budget.amount.toLocaleString()}
                  </Text>
                </TouchableOpacity>
              );
            })}
            {stats.budgets.length === 0 && (
              <Text className="text-gray-500 italic px-4">No active budgets</Text>
            )}
          </ScrollView>
        </View>

        {/* Recent Transactions */}
        <View className="px-4">
          <Text className="text-lg font-bold text-gray-900 mb-3">Recent Transactions</Text>
          <View className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {stats.recentTransactions.map((t, index) => (
              <TouchableOpacity
                key={t.id}
                className={`p-4 flex-row items-center justify-between ${index !== stats.recentTransactions.length - 1 ? 'border-b border-gray-100' : ''}`}
              >
                <View className="flex-1 mr-4">
                  <Text className="text-gray-900 font-medium" numberOfLines={1}>{t.description}</Text>
                  <Text className="text-gray-500 text-xs">{new Date(t.date).toLocaleDateString()}</Text>
                </View>
                <Text className={`font-bold ${t.type === TransactionType.EXPENSE ? 'text-red-500' : t.type === TransactionType.INCOME ? 'text-green-500' : 'text-gray-900'}`}>
                  {t.type === TransactionType.EXPENSE ? '-' : t.type === TransactionType.INCOME ? '+' : ''}
                  {formatCurrency(Number(t.amount))}
                </Text>
              </TouchableOpacity>
            ))}
            {stats.recentTransactions.length === 0 && (
              <View className="p-6 items-center">
                <Text className="text-gray-500 italic">No recent transactions</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
