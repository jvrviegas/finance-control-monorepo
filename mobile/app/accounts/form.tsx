import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  bankAccountsApi,
  AccountType,
  CreateBankAccountDto,
  BankAccount,
} from '../../src/services/api/bankAccounts';

const ACCOUNT_TYPES = [
  { value: AccountType.CHECKING, label: 'Checking', color: '#007AFF', icon: '🏦' },
  { value: AccountType.SAVINGS, label: 'Savings', color: '#34C759', icon: '💰' },
  { value: AccountType.CREDIT_CARD, label: 'Credit Card', color: '#FF9500', icon: '💳' },
  { value: AccountType.CASH, label: 'Cash', color: '#5856D6', icon: '💵' },
  { value: AccountType.INVESTMENT, label: 'Investment', color: '#AF52DE', icon: '📈' },
  { value: AccountType.OTHER, label: 'Other', color: '#8E8E93', icon: '📁' },
];

const CURRENCY_OPTIONS = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
];

export default function AccountFormScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEditing = !!id;

  // TODO: Get workspace ID from context/state
  const workspaceId = 'temp-workspace-id';

  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>(AccountType.CHECKING);
  const [balance, setBalance] = useState('0');
  const [currency, setCurrency] = useState('USD');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [active, setActive] = useState(true);

  // Load existing account if editing
  useEffect(() => {
    if (isEditing && id) {
      loadAccount();
    }
  }, [id]);

  const loadAccount = async () => {
    try {
      const account = await bankAccountsApi.getOne(workspaceId, id!);
      setName(account.name);
      setType(account.type);
      setBalance(account.balance.toString());
      setCurrency(account.currency || 'USD');
      setBankName(account.bankName || '');
      setAccountNumber(account.accountNumber || '');
      setNotes(account.notes || '');
      setActive(account.active);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to load account');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Please enter an account name');
      return;
    }

    const numBalance = parseFloat(balance);
    if (isNaN(numBalance)) {
      Alert.alert('Validation Error', 'Please enter a valid balance');
      return;
    }

    setSubmitting(true);

    try {
      const data: CreateBankAccountDto = {
        name: name.trim(),
        type,
        balance: numBalance,
        currency,
        bankName: bankName.trim() || undefined,
        accountNumber: accountNumber.trim() || undefined,
        notes: notes.trim() || undefined,
        active,
      };

      if (isEditing && id) {
        await bankAccountsApi.update(workspaceId, id, data);
        Alert.alert('Success', 'Account updated successfully');
      } else {
        await bankAccountsApi.create(workspaceId, data);
        Alert.alert('Success', 'Account created successfully');
      }

      router.back();
    } catch (err: any) {
      Alert.alert('Error', err.message || `Failed to ${isEditing ? 'update' : 'create'} account`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#007AFF" />
        <Text className="text-gray-500 mt-4">Loading account...</Text>
      </View>
    );
  }

  const selectedTypeConfig = ACCOUNT_TYPES.find((t) => t.value === type);

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="p-4">
        {/* Header */}
        <Text className="text-3xl font-bold text-gray-900 mb-2">
          {isEditing ? 'Edit Account' : 'Add Account'}
        </Text>
        <Text className="text-gray-500 mb-6">
          {isEditing ? 'Update your account details' : 'Create a new bank account'}
        </Text>

        {/* Account Name */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-2">Account Name *</Text>
          <TextInput
            className="bg-white rounded-xl px-4 py-3 text-base text-gray-900"
            placeholder="e.g., Main Checking"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
        </View>

        {/* Account Type */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-2">Account Type *</Text>
          <View className="flex-row flex-wrap gap-2">
            {ACCOUNT_TYPES.map((accountType) => {
              const isSelected = type === accountType.value;
              return (
                <TouchableOpacity
                  key={accountType.value}
                  className={`flex-row items-center px-4 py-2 rounded-full ${
                    isSelected ? '' : 'bg-white'
                  }`}
                  style={isSelected ? { backgroundColor: accountType.color } : {}}
                  onPress={() => setType(accountType.value)}
                >
                  <Text className="mr-2">{accountType.icon}</Text>
                  <Text
                    className={`text-sm font-medium ${
                      isSelected ? 'text-white' : 'text-gray-700'
                    }`}
                  >
                    {accountType.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Initial Balance */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-2">
            {isEditing ? 'Current Balance *' : 'Initial Balance *'}
          </Text>
          <View className="flex-row items-center">
            <View className="bg-white rounded-xl flex-1 flex-row items-center px-4 py-3">
              <Text className="text-gray-500 mr-2">
                {CURRENCY_OPTIONS.find((c) => c.code === currency)?.symbol}
              </Text>
              <TextInput
                className="flex-1 text-base text-gray-900"
                placeholder="0.00"
                value={balance}
                onChangeText={setBalance}
                keyboardType="decimal-pad"
              />
            </View>
          </View>
        </View>

        {/* Currency */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-2">Currency</Text>
          <View className="flex-row flex-wrap gap-2">
            {CURRENCY_OPTIONS.map((curr) => {
              const isSelected = currency === curr.code;
              return (
                <TouchableOpacity
                  key={curr.code}
                  className={`px-4 py-2 rounded-full ${
                    isSelected ? 'bg-blue-500' : 'bg-white'
                  }`}
                  onPress={() => setCurrency(curr.code)}
                >
                  <Text
                    className={`text-sm font-medium ${
                      isSelected ? 'text-white' : 'text-gray-700'
                    }`}
                  >
                    {curr.symbol} {curr.code}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Bank Name (Optional) */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-2">Bank Name (Optional)</Text>
          <TextInput
            className="bg-white rounded-xl px-4 py-3 text-base text-gray-900"
            placeholder="e.g., Chase, Bank of America"
            value={bankName}
            onChangeText={setBankName}
            autoCapitalize="words"
          />
        </View>

        {/* Account Number (Optional) */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-2">
            Account Number (Optional)
          </Text>
          <TextInput
            className="bg-white rounded-xl px-4 py-3 text-base text-gray-900"
            placeholder="Last 4 digits for security"
            value={accountNumber}
            onChangeText={setAccountNumber}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={16}
          />
        </View>

        {/* Notes (Optional) */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-2">Notes (Optional)</Text>
          <TextInput
            className="bg-white rounded-xl px-4 py-3 text-base text-gray-900"
            placeholder="Add any notes about this account..."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Active Status */}
        <TouchableOpacity
          className="flex-row items-center justify-between bg-white rounded-xl px-4 py-4 mb-6"
          onPress={() => setActive(!active)}
        >
          <View>
            <Text className="text-base font-medium text-gray-900">Active Account</Text>
            <Text className="text-sm text-gray-500 mt-1">
              {active ? 'Account is active' : 'Account is inactive'}
            </Text>
          </View>
          <View
            className={`w-12 h-7 rounded-full justify-center ${
              active ? 'bg-blue-500' : 'bg-gray-300'
            }`}
          >
            <View
              className={`w-5 h-5 bg-white rounded-full ${
                active ? 'ml-auto mr-1' : 'ml-1'
              }`}
            />
          </View>
        </TouchableOpacity>

        {/* Buttons */}
        <View className="flex-row gap-3 mb-8">
          <TouchableOpacity
            className="flex-1 bg-gray-200 py-4 rounded-xl"
            onPress={() => router.back()}
            disabled={submitting}
          >
            <Text className="text-gray-700 text-center font-semibold text-base">Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="flex-1 py-4 rounded-xl"
            style={{ backgroundColor: selectedTypeConfig?.color || '#007AFF' }}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white text-center font-semibold text-base">
                {isEditing ? 'Update' : 'Create'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}
