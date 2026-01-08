import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { bankAccountsApi, BankAccount, AccountType } from '../../src/services/api/bankAccounts';
import { useAuth } from '../../src/contexts/AuthContext';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';
import { useRealtimeUpdates } from '../../src/hooks/useRealtimeUpdates';

const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  [AccountType.CHECKING]: 'Checking',
  [AccountType.SAVINGS]: 'Savings',
  [AccountType.CREDIT_CARD]: 'Credit Card',
  [AccountType.CASH]: 'Cash',
  [AccountType.INVESTMENT]: 'Investment',
  [AccountType.OTHER]: 'Other',
};

const ACCOUNT_TYPE_COLORS: Record<AccountType, string> = {
  [AccountType.CHECKING]: '#007AFF',
  [AccountType.SAVINGS]: '#34C759',
  [AccountType.CREDIT_CARD]: '#FF9500',
  [AccountType.CASH]: '#5856D6',
  [AccountType.INVESTMENT]: '#AF52DE',
  [AccountType.OTHER]: '#8E8E93',
};

export default function AccountsScreen() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const workspaceId = currentWorkspace?.id;

  const loadAccounts = async () => {
    // Don't load if not authenticated
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    // Skip loading if no workspace ID
    if (!workspaceId) {
      console.log('No workspace ID available - skipping account load');
      setLoading(false);
      setRefreshing(false);
      setError(null);
      setAccounts([]);
      return;
    }

    try {
      setError(null);
      const data = await bankAccountsApi.getAll(workspaceId);
      setAccounts(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load accounts');
      console.error('Error loading accounts:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    // Only load accounts when auth is ready, user is authenticated, and workspace is available
    if (!authLoading && isAuthenticated && currentWorkspace) {
      loadAccounts();
    } else if (!authLoading && (!isAuthenticated || !currentWorkspace)) {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, currentWorkspace]);

  // Real-time updates
  useRealtimeUpdates({
    resourceType: 'bank_account',
    onCreated: (account) => {
      console.log('📡 New account created:', account.name);
      setAccounts((prev) => [...prev, account]);
    },
    onUpdated: (account) => {
      console.log('📡 Account updated:', account.name);
      setAccounts((prev) => prev.map((a) => (a.id === account.id ? account : a)));
    },
    onDeleted: (data) => {
      console.log('📡 Account deleted:', data.id);
      setAccounts((prev) => prev.filter((a) => a.id !== data.id));
    },
  });

  const handleRefresh = () => {
    setRefreshing(true);
    loadAccounts();
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  };

  const renderAccountCard = ({ item }: { item: BankAccount }) => {
    const accountColor = item.color || ACCOUNT_TYPE_COLORS[item.type];
    
    return (
      <TouchableOpacity
        className="bg-white rounded-2xl p-4 mb-3 mx-4 shadow-sm"
        style={{
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.1,
          shadowRadius: 3,
          elevation: 2,
        }}
        onPress={() => {
          router.push(`/accounts/${item.id}`);
        }}
      >
        <View className="flex-row items-center justify-between mb-2">
          <View className="flex-row items-center flex-1">
            <View
              className="w-10 h-10 rounded-full items-center justify-center mr-3"
              style={{ backgroundColor: accountColor + '20' }}
            >
              <Text style={{ color: accountColor, fontSize: 18, fontWeight: '600' }}>
                {item.icon || item.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-gray-900">{item.name}</Text>
              <Text className="text-sm text-gray-500">
                {ACCOUNT_TYPE_LABELS[item.type]}
                {item.bankName ? ` • ${item.bankName}` : ''}
              </Text>
            </View>
          </View>
        </View>
        <View className="flex-row justify-between items-center mt-2">
          <Text className="text-2xl font-bold text-gray-900">
            {formatCurrency(Number(item.balance), item.currency)}
          </Text>
          {!item.active && (
            <View className="bg-gray-100 px-2 py-1 rounded">
              <Text className="text-xs text-gray-600">Inactive</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => {
    const totalBalance = accounts.reduce((sum, account) => sum + Number(account.balance), 0);
    const activeAccounts = accounts.filter(a => a.active);

    return (
      <View className="px-4 pt-4 pb-6">
        <View className="bg-blue-500 rounded-3xl p-6 shadow-lg">
          <Text className="text-white text-sm font-medium opacity-90 mb-1">Total Balance</Text>
          <Text className="text-white text-4xl font-bold mb-4">{formatCurrency(totalBalance)}</Text>
          <View className="flex-row justify-between">
            <View>
              <Text className="text-white text-xs opacity-75">Active Accounts</Text>
              <Text className="text-white text-lg font-semibold">{activeAccounts.length}</Text>
            </View>
            <View>
              <Text className="text-white text-xs opacity-75">Total Accounts</Text>
              <Text className="text-white text-lg font-semibold">{accounts.length}</Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderEmpty = () => (
    <View className="flex-1 justify-center items-center px-8 py-12">
      <Text className="text-6xl mb-4">🎉</Text>
      <Text className="text-xl font-bold text-gray-900 mb-2">Welcome to Finance Control!</Text>
      <Text className="text-base text-gray-500 text-center mb-6">
        {workspaceId 
          ? "Add your first bank account to start tracking your finances"
          : "Workspace management is coming soon. Stay tuned!"}
      </Text>
      {workspaceId && (
        <TouchableOpacity
          className="bg-blue-500 px-6 py-3 rounded-full"
          onPress={() => router.push('/accounts/form')}
        >
          <Text className="text-white font-semibold">Add Account</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#007AFF" />
        <Text className="text-gray-500 mt-4">Loading accounts...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50 px-8">
        <Text className="text-6xl mb-4">⚠️</Text>
        <Text className="text-xl font-bold text-gray-900 mb-2">Error</Text>
        <Text className="text-base text-gray-500 text-center mb-6">{error}</Text>
        <TouchableOpacity
          className="bg-blue-500 px-6 py-3 rounded-full"
          onPress={loadAccounts}
        >
          <Text className="text-white font-semibold">Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <FlatList
        data={accounts}
        renderItem={renderAccountCard}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={accounts.length > 0 ? renderHeader : null}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={{ paddingBottom: 20, flexGrow: 1 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#007AFF" />
        }
      />
      {accounts.length > 0 && (
        <TouchableOpacity
          className="absolute bottom-6 right-6 bg-blue-500 w-14 h-14 rounded-full items-center justify-center shadow-lg"
          style={{
            shadowColor: '#007AFF',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 5,
          }}
          onPress={() => router.push('/accounts/form')}
        >
          <Text className="text-white text-3xl font-light">+</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
