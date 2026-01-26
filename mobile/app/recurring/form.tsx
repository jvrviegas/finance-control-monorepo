import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';
import {
  recurringTransactionsApi,
  RecurringTransactionType,
  RecurringFrequency,
} from '../../src/services/api/recurringTransactions';
import { categoriesApi, Category, CategoryType } from '../../src/services/api/categories';
import { bankAccountsApi, BankAccount } from '../../src/services/api/bankAccounts';
import { Input } from '../../src/components';
import { haptics } from '../../src/utils/haptics';

const FREQUENCY_OPTIONS = [
  { value: RecurringFrequency.WEEKLY, label: 'Weekly' },
  { value: RecurringFrequency.BIWEEKLY, label: 'Biweekly' },
  { value: RecurringFrequency.MONTHLY, label: 'Monthly' },
  { value: RecurringFrequency.QUARTERLY, label: 'Quarterly' },
  { value: RecurringFrequency.YEARLY, label: 'Yearly' },
];

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const TYPE_OPTIONS = [
  { value: RecurringTransactionType.EXPENSE, label: 'Expense' },
  { value: RecurringTransactionType.INCOME, label: 'Income' },
];

export default function RecurringFormScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { currentWorkspace } = useWorkspace();
  const router = useRouter();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<RecurringTransactionType>(RecurringTransactionType.EXPENSE);
  const [frequency, setFrequency] = useState<RecurringFrequency>(RecurringFrequency.MONTHLY);
  const [dayOfMonth, setDayOfMonth] = useState<number>(1);
  const [dayOfWeek, setDayOfWeek] = useState<number>(1);
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [accountId, setAccountId] = useState<string | undefined>();
  const [categories, setCategories] = useState<Category[]>([]);
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (currentWorkspace) {
      loadData();
    }
  }, [currentWorkspace, id]);

  const loadData = async () => {
    if (!currentWorkspace) return;
    try {
      setLoading(true);
      const [cats, accs] = await Promise.all([
        categoriesApi.getAll(currentWorkspace.id),
        bankAccountsApi.getAll(currentWorkspace.id),
      ]);
      setCategories(cats);
      setAccounts(accs);

      if (id) {
        const data = await recurringTransactionsApi.getOne(currentWorkspace.id, id);
        setName(data.name);
        setDescription(data.description || '');
        setAmount(String(data.amount));
        setType(data.type);
        setFrequency(data.frequency);
        if (data.dayOfMonth) setDayOfMonth(data.dayOfMonth);
        if (data.dayOfWeek !== null) setDayOfWeek(data.dayOfWeek);
        if (data.categoryId) setCategoryId(data.categoryId);
        if (data.defaultAccountId) setAccountId(data.defaultAccountId);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('Error', 'Failed to load data');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!currentWorkspace) return;
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a name');
      return;
    }
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    const data = {
      name: name.trim(),
      description: description.trim() || undefined,
      amount: Number(amount),
      type,
      frequency,
      dayOfMonth: needsDayOfMonth() ? dayOfMonth : undefined,
      dayOfWeek: needsDayOfWeek() ? dayOfWeek : undefined,
      categoryId: categoryId || undefined,
      defaultAccountId: accountId || undefined,
      startDate: new Date().toISOString().split('T')[0],
    };

    router.back();

    try {
      if (id) {
        await recurringTransactionsApi.update(currentWorkspace.id, id, data);
      } else {
        await recurringTransactionsApi.create(currentWorkspace.id, data);
      }
    } catch (error) {
      console.error('Error saving recurring transaction:', error);
      Alert.alert('Error', 'Failed to save recurring transaction');
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Recurring Transaction',
      'Are you sure you want to delete this recurring transaction?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (!currentWorkspace || !id) return;
            router.back();
            try {
              await recurringTransactionsApi.delete(currentWorkspace.id, id);
            } catch (error) {
              console.error('Error deleting recurring transaction:', error);
              Alert.alert('Error', 'Failed to delete');
            }
          },
        },
      ]
    );
  };

  const needsDayOfMonth = (): boolean => {
    return [
      RecurringFrequency.MONTHLY,
      RecurringFrequency.QUARTERLY,
      RecurringFrequency.YEARLY,
    ].includes(frequency);
  };

  const needsDayOfWeek = (): boolean => {
    return [RecurringFrequency.WEEKLY, RecurringFrequency.BIWEEKLY].includes(frequency);
  };

  const filteredCategories = categories.filter((c) => {
    if (type === RecurringTransactionType.INCOME) {
      return c.type === CategoryType.INCOME;
    }
    return c.type === CategoryType.EXPENSE;
  });

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-systemBackground">
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-systemBackground">
      <View className="px-4 py-6 border-b border-systemGray6 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-systemBlue text-lg">Cancel</Text>
        </TouchableOpacity>
        <Text className="text-xl font-bold text-label">
          {id ? 'Edit Recurring' : 'New Recurring'}
        </Text>
        <TouchableOpacity onPress={handleSave} disabled={submitting}>
          <Text
            className={`text-lg font-semibold ${
              submitting ? 'text-systemGray' : 'text-systemBlue'
            }`}
          >
            Save
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-4 py-6">
        <View className="space-y-6">
          {/* Type Selector */}
          <View>
            <Text className="text-sm font-semibold text-secondaryLabel mb-3 px-1">
              Type
            </Text>
            <View className="flex-row bg-systemGray6 p-1 rounded-xl">
              {TYPE_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => {
                    haptics.selection();
                    setType(option.value);
                    setCategoryId(undefined);
                  }}
                  className="flex-1 py-3 rounded-lg items-center"
                  style={type === option.value ? { backgroundColor: 'white' } : undefined}
                >
                  <Text
                    style={
                      type === option.value
                        ? { color: option.value === RecurringTransactionType.INCOME ? '#34C759' : '#FF3B30', fontWeight: '600' }
                        : { color: '#8E8E93' }
                    }
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Name */}
          <Input
            label="Name"
            value={name}
            onChangeText={setName}
            placeholder="e.g. Rent, Netflix, Salary"
          />

          {/* Amount */}
          <Input
            label="Amount"
            value={amount}
            onChangeText={setAmount}
            placeholder="0.00"
            keyboardType="decimal-pad"
          />

          {/* Description */}
          <Input
            label="Description (Optional)"
            value={description}
            onChangeText={setDescription}
            placeholder="Add a note..."
            multiline
          />

          {/* Frequency */}
          <View>
            <Text className="text-sm font-semibold text-secondaryLabel mb-3 px-1">
              Frequency
            </Text>
            <View className="bg-systemGray6 rounded-xl overflow-hidden">
              {FREQUENCY_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => {
                    haptics.selection();
                    setFrequency(option.value);
                  }}
                  className={`px-4 py-3 border-b border-systemGray5 ${
                    frequency === option.value ? 'bg-white' : ''
                  }`}
                >
                  <Text
                    className={
                      frequency === option.value
                        ? 'text-label font-semibold'
                        : 'text-secondaryLabel'
                    }
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Day of Week (for weekly/biweekly) */}
          {needsDayOfWeek() && (
            <View>
              <Text className="text-sm font-semibold text-secondaryLabel mb-3 px-1">
                Day of Week
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row">
                  {DAY_NAMES.map((day, index) => (
                    <TouchableOpacity
                      key={day}
                      onPress={() => {
                        haptics.selection();
                        setDayOfWeek(index);
                      }}
                      className="px-4 py-2 rounded-full mr-2"
                      style={{
                        backgroundColor: dayOfWeek === index ? '#007AFF' : '#F2F2F7',
                      }}
                    >
                      <Text
                        className="font-medium"
                        style={{ color: dayOfWeek === index ? 'white' : '#8E8E93' }}
                      >
                        {day.substring(0, 3)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>
          )}

          {/* Day of Month (for monthly/quarterly/yearly) */}
          {needsDayOfMonth() && (
            <View>
              <Text className="text-sm font-semibold text-secondaryLabel mb-3 px-1">
                Day of Month
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row flex-wrap" style={{ width: 400 }}>
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                    <TouchableOpacity
                      key={day}
                      onPress={() => {
                        haptics.selection();
                        setDayOfMonth(day);
                      }}
                      className="w-10 h-10 rounded-full m-1 items-center justify-center"
                      style={{
                        backgroundColor: dayOfMonth === day ? '#007AFF' : '#F2F2F7',
                      }}
                    >
                      <Text
                        className="font-medium"
                        style={{ color: dayOfMonth === day ? 'white' : '#8E8E93' }}
                      >
                        {day}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>
          )}

          {/* Category */}
          <View>
            <Text className="text-sm font-semibold text-secondaryLabel mb-3 px-1">
              Category (Optional)
            </Text>
            <View className="bg-systemGray6 rounded-xl overflow-hidden">
              <TouchableOpacity
                onPress={() => {
                  haptics.selection();
                  setCategoryId(undefined);
                }}
                className={`px-4 py-3 border-b border-systemGray5 ${
                  !categoryId ? 'bg-white' : ''
                }`}
              >
                <Text className={!categoryId ? 'text-label font-semibold' : 'text-secondaryLabel'}>
                  None
                </Text>
              </TouchableOpacity>
              {filteredCategories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => {
                    haptics.selection();
                    setCategoryId(cat.id);
                  }}
                  className={`px-4 py-3 border-b border-systemGray5 ${
                    categoryId === cat.id ? 'bg-white' : ''
                  }`}
                >
                  <View className="flex-row items-center">
                    <View
                      className="w-3 h-3 rounded-full mr-2"
                      style={{ backgroundColor: cat.color || '#007AFF' }}
                    />
                    <Text
                      className={
                        categoryId === cat.id
                          ? 'text-label font-semibold'
                          : 'text-secondaryLabel'
                      }
                    >
                      {cat.name}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Default Account */}
          <View>
            <Text className="text-sm font-semibold text-secondaryLabel mb-3 px-1">
              Default Account (Optional)
            </Text>
            <View className="bg-systemGray6 rounded-xl overflow-hidden">
              <TouchableOpacity
                onPress={() => {
                  haptics.selection();
                  setAccountId(undefined);
                }}
                className={`px-4 py-3 border-b border-systemGray5 ${
                  !accountId ? 'bg-white' : ''
                }`}
              >
                <Text className={!accountId ? 'text-label font-semibold' : 'text-secondaryLabel'}>
                  None
                </Text>
              </TouchableOpacity>
              {accounts.map((acc) => (
                <TouchableOpacity
                  key={acc.id}
                  onPress={() => {
                    haptics.selection();
                    setAccountId(acc.id);
                  }}
                  className={`px-4 py-3 border-b border-systemGray5 ${
                    accountId === acc.id ? 'bg-white' : ''
                  }`}
                >
                  <Text
                    className={
                      accountId === acc.id ? 'text-label font-semibold' : 'text-secondaryLabel'
                    }
                  >
                    {acc.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Delete Button */}
          {id && (
            <TouchableOpacity onPress={handleDelete} className="mt-8 py-4 items-center">
              <Text className="text-systemRed font-semibold text-lg">
                Delete Recurring Transaction
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View className="h-20" />
      </ScrollView>
    </View>
  );
}
