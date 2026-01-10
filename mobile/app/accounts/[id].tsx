import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useEffect, useState } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { bankAccountsApi, BankAccount, AccountType } from '../../src/services/api/bankAccounts';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';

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

export default function AccountDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { currentWorkspace } = useWorkspace();
  const [account, setAccount] = useState<BankAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAccount = async () => {
    if (!currentWorkspace) return;
    console.log({ currentWorkspace })
    try {
      setError(null);
      const data = await bankAccountsApi.getOne(currentWorkspace.id, id);
      setAccount(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load account');
      console.error('Error loading account:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id && currentWorkspace) {
      loadAccount();
    }
  }, [id, currentWorkspace]);

  const handleDelete = () => {
    Alert.alert(
      'Delete Account',
      `Are you sure you want to delete "${account?.name}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (!currentWorkspace) return;
            try {
              await bankAccountsApi.delete(currentWorkspace.id, id);
              router.back();
            } catch (err: any) {
              Alert.alert('Error', err.message || 'Failed to delete account');
            }
          },
        },
      ]
    );
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#007AFF" />
        <Text className="text-gray-500 mt-4">Loading account...</Text>
      </View>
    );
  }

  if (error || !account) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50 px-8">
        <Text className="text-6xl mb-4">⚠️</Text>
        <Text className="text-xl font-bold text-gray-900 mb-2">Error</Text>
        <Text className="text-base text-gray-500 text-center mb-6">
          {error || 'Account not found'}
        </Text>
        <TouchableOpacity
          className="bg-blue-500 px-6 py-3 rounded-full"
          onPress={() => router.back()}
        >
          <Text className="text-white font-semibold">Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const accountColor = account.color || ACCOUNT_TYPE_COLORS[account.type];

  return (
    <View className="flex-1 bg-gray-50">
      <View className="px-4 py-6 border-b border-gray-200 bg-white flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-systemBlue text-lg">Back</Text>
        </TouchableOpacity>
        <Text className="text-xl font-bold text-label">Account Details</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView className="flex-1">
        {/* Header Card */}
      <View
        className="m-4 p-6 rounded-3xl"
        style={{ backgroundColor: accountColor }}
      >
        <View className="flex-row items-center mb-4">
          <View
            className="w-16 h-16 rounded-full items-center justify-center mr-4 bg-white bg-opacity-20"
          >
            <Text className="text-white text-2xl font-bold">
              {account.icon || account.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">{account.name}</Text>
            <Text className="text-white text-sm opacity-90">
              {ACCOUNT_TYPE_LABELS[account.type]}
            </Text>
          </View>
        </View>
        <View className="border-t border-white border-opacity-20 pt-4">
          <Text className="text-white text-sm opacity-75 mb-1">Current Balance</Text>
          <Text className="text-white text-4xl font-bold">
            {formatCurrency(Number(account.balance), account.currency)}
          </Text>
        </View>
      </View>

      {/* Account Details */}
      <View className="bg-white mx-4 rounded-2xl p-4 mb-4">
        <Text className="text-lg font-bold text-gray-900 mb-4">Account Details</Text>

        {account.bankName && (
          <View className="flex-row justify-between items-center py-3 border-b border-gray-100">
            <Text className="text-gray-600">Bank Name</Text>
            <Text className="text-gray-900 font-medium">{account.bankName}</Text>
          </View>
        )}

        {account.accountNumber && (
          <View className="flex-row justify-between items-center py-3 border-b border-gray-100">
            <Text className="text-gray-600">Account Number</Text>
            <Text className="text-gray-900 font-medium">
              ****{account.accountNumber.slice(-4)}
            </Text>
          </View>
        )}

        {account.currency && (
          <View className="flex-row justify-between items-center py-3 border-b border-gray-100">
            <Text className="text-gray-600">Currency</Text>
            <Text className="text-gray-900 font-medium">{account.currency}</Text>
          </View>
        )}

        <View className="flex-row justify-between items-center py-3 border-b border-gray-100">
          <Text className="text-gray-600">Status</Text>
          <View className={`px-3 py-1 rounded-full ${account.active ? 'bg-green-100' : 'bg-gray-100'}`}>
            <Text className={`text-xs font-medium ${account.active ? 'text-green-700' : 'text-gray-700'}`}>
              {account.active ? 'Active' : 'Inactive'}
            </Text>
          </View>
        </View>

        <View className="flex-row justify-between items-center py-3">
          <Text className="text-gray-600">Created</Text>
          <Text className="text-gray-900 font-medium">{formatDate(account.createdAt)}</Text>
        </View>
      </View>

      {/* Notes */}
      {account.notes && (
        <View className="bg-white mx-4 rounded-2xl p-4 mb-4">
          <Text className="text-lg font-bold text-gray-900 mb-2">Notes</Text>
          <Text className="text-gray-700 leading-5">{account.notes}</Text>
        </View>
      )}

      {/* Actions */}
      <View className="mx-4 mb-8">
        <TouchableOpacity
          className="bg-blue-500 py-4 rounded-xl mb-3"
          onPress={() => router.push(`/accounts/form?id=${id}`)}
        >
          <Text className="text-white text-center font-semibold text-base">Edit Account</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-red-50 py-4 rounded-xl"
          onPress={handleDelete}
        >
          <Text className="text-red-600 text-center font-semibold text-base">Delete Account</Text>
        </TouchableOpacity>
      </View>

      {/* Recent Transactions */}
      <View className="bg-white mx-4 rounded-2xl p-4 mb-8">
        <Text className="text-lg font-bold text-gray-900 mb-4">Recent Transactions</Text>
        <View className="items-center py-8">
          <Text className="text-gray-400 text-sm">No transactions yet</Text>
          <Text className="text-gray-400 text-xs mt-1">Transactions will appear here</Text>
        </View>
      </View>
    </ScrollView>
  </View>
  );
}
