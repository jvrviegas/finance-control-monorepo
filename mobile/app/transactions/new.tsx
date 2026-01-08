import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';
import { transactionsApi, TransactionType } from '../../src/services/api/transactions';
import { categoriesApi, Category } from '../../src/services/api/categories';
import { bankAccountsApi, BankAccount } from '../../src/services/api/bankAccounts';
import { Input, Button } from '../../src/components';

export default function NewTransactionScreen() {
  const router = useRouter();
  const { currentWorkspace } = useWorkspace();
  
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [categoryId, setCategoryId] = useState<string | undefined>(undefined);
  const [accountId, setAccountId] = useState<string | undefined>(undefined);
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (currentWorkspace) {
      loadData();
    }
  }, [currentWorkspace]);

  const loadData = async () => {
    if (!currentWorkspace) return;
    try {
      setLoading(true);
      const [categoriesData, accountsData] = await Promise.all([
        categoriesApi.getAll(currentWorkspace.id),
        bankAccountsApi.getAll(currentWorkspace.id),
      ]);
      
      setCategories(categoriesData);
      setAccounts(accountsData);
      
      // Default to first account
      if (accountsData.length > 0) {
        setAccountId(accountsData[0].id);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('Error', 'Failed to load workspace data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!currentWorkspace) return;
    
    if (!amount || isNaN(parseFloat(amount))) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Error', 'Please enter a description');
      return;
    }
    if (!accountId) {
      Alert.alert('Error', 'Please select an account');
      return;
    }

    try {
      setSubmitting(true);
      await transactionsApi.create(currentWorkspace.id, {
        amount: parseFloat(amount),
        description,
        type,
        date: new Date().toISOString(),
        accountId,
        categoryId: categoryId || undefined,
      });
      router.back();
    } catch (error) {
      console.error('Error creating transaction:', error);
      Alert.alert('Error', 'Failed to create transaction');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-systemBackground">
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-systemBackground">
      <View className="px-4 py-4 border-b border-systemGray6 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-systemBlue text-lg">Cancel</Text>
        </TouchableOpacity>
        <Text className="text-lg font-bold text-label">New Transaction</Text>
        <View style={{ width: 50 }} />
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView className="flex-1 px-4 py-6">
          {/* Type Selector */}
          <View className="flex-row bg-systemGray6 p-1 rounded-xl mb-6">
            {[TransactionType.EXPENSE, TransactionType.INCOME, TransactionType.TRANSFER].map((t) => (
              <TouchableOpacity
                key={t}
                onPress={() => setType(t)}
                className={`flex-1 py-2 rounded-lg items-center ${type === t ? 'bg-white shadow-sm' : ''}`}
              >
                <Text className={`capitalize ${type === t ? 'text-label font-semibold' : 'text-secondaryLabel'}`}>
                  {t}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Amount Input */}
          <View className="items-center mb-8">
            <Text className="text-secondaryLabel mb-2">Amount</Text>
            <View className="flex-row items-center">
              <Text className="text-4xl font-bold text-label mr-1">$</Text>
              <Input
                value={amount}
                onChangeText={setAmount}
                placeholder="0.00"
                keyboardType="decimal-pad"
                containerStyle={{ minWidth: 150 }}
                style={{ fontSize: 40, fontWeight: 'bold', textAlign: 'center', backgroundColor: 'transparent', padding: 0 }}
                placeholderTextColor="#C7C7CC"
                autoFocus
              />
            </View>
          </View>

          <View className="space-y-4">
            <Input
              label="Description"
              value={description}
              onChangeText={setDescription}
              placeholder="What is this for?"
            />

            {/* Account Selector */}
            <View>
              <Text className="text-sm font-medium text-systemGray mb-2">Account</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="space-x-2">
                {accounts.map((acc) => (
                  <TouchableOpacity
                    key={acc.id}
                    onPress={() => setAccountId(acc.id)}
                    className={`px-4 py-3 rounded-xl border ${accountId === acc.id ? 'bg-systemBlue border-systemBlue' : 'bg-systemGray6 border-transparent'}`}
                  >
                    <Text className={`font-semibold ${accountId === acc.id ? 'text-white' : 'text-label'}`}>
                      {acc.name}
                    </Text>
                    <Text className={`text-xs ${accountId === acc.id ? 'text-white/80' : 'text-secondaryLabel'}`}>
                      ${acc.balance.toLocaleString()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Category Selector */}
            {type !== TransactionType.TRANSFER && (
              <View>
                <Text className="text-sm font-medium text-systemGray mb-2">Category</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="space-x-2">
                  <TouchableOpacity
                    onPress={() => setCategoryId(undefined)}
                    className={`px-4 py-3 rounded-xl border ${!categoryId ? 'bg-systemBlue border-systemBlue' : 'bg-systemGray6 border-transparent'}`}
                  >
                    <Text className={!categoryId ? 'text-white font-semibold' : 'text-label'}>None</Text>
                  </TouchableOpacity>
                  {categories
                    .filter(c => c.type === (type as unknown as string))
                    .map((cat) => (
                    <TouchableOpacity
                      key={cat.id}
                      onPress={() => setCategoryId(cat.id)}
                      className={`px-4 py-3 rounded-xl border ${categoryId === cat.id ? 'bg-systemBlue border-systemBlue' : 'bg-systemGray6 border-transparent'}`}
                    >
                      <View className="flex-row items-center">
                        <View className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: cat.color }} />
                        <Text className={`font-semibold ${categoryId === cat.id ? 'text-white' : 'text-label'}`}>
                          {cat.name}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>
        </ScrollView>

        <View className="p-4 bg-systemBackground border-t border-systemGray6">
          <Button
            title="Save Transaction"
            onPress={handleSubmit}
            loading={submitting}
            disabled={submitting}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
