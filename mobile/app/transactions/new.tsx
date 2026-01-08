import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, KeyboardAvoidingView, Platform, ActivityIndicator, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';
import { transactionsApi, TransactionType } from '../../src/services/api/transactions';
import { categoriesApi, Category } from '../../src/services/api/categories';
import { bankAccountsApi, BankAccount } from '../../src/services/api/bankAccounts';
import { Input, Button } from '../../src/components';

const TRANSACTION_TYPE_OPTIONS = [TransactionType.EXPENSE, TransactionType.INCOME, TransactionType.TRANSFER];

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

    const transactionData = {
      amount: parseFloat(amount),
      description,
      type,
      date: new Date().toISOString(),
      accountId,
      categoryId: categoryId || undefined,
    };

    // Navigate back immediately for optimistic feel
    // Real-time updates will show the new transaction
    router.back();

    // Submit in background
    try {
      await transactionsApi.create(currentWorkspace.id, transactionData);
      // Success! Real-time update will show the transaction
    } catch (error) {
      console.error('Error creating transaction:', error);
      Alert.alert('Error', 'Failed to create transaction');
      // Real-time rollback will happen automatically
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
            {TRANSACTION_TYPE_OPTIONS.map((t) => (
              <TouchableOpacity
                key={t}
                onPress={() => setType(t)}
                className="flex-1 py-2 rounded-lg items-center"
                style={type === t ? { backgroundColor: 'white' } : undefined}
              >
                <Text 
                  className="capitalize"
                  style={type === t ? { color: '#000000', fontWeight: '600' } : { color: '#8E8E93' }}
                >
                  {t}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Amount Input */}
          <View className="items-center mb-8">
            <Text className="text-secondaryLabel mb-2">Amount</Text>
            <View className="flex-row items-center">
              <Text className="text-4xl font-bold text-label mr-2">$</Text>
              <TextInput
                value={amount}
                onChangeText={setAmount}
                placeholder="0.00"
                keyboardType="decimal-pad"
                placeholderTextColor="#C7C7CC"
                autoFocus
                style={{
                  fontSize: 40,
                  fontWeight: 'bold',
                  textAlign: 'center',
                  color: '#000000',
                  minWidth: 150,
                  padding: 0,
                }}
              />
            </View>
          </View>

          <View>
            <View className="mb-6">
              <Input
                label="Description"
                value={description}
                onChangeText={setDescription}
                placeholder="What is this for?"
              />
            </View>

            {/* Account Selector */}
            <View className="mb-6">
              <Text className="text-sm font-medium text-systemGray mb-2">Account</Text>
              {accounts.length === 0 ? (
                <View className="px-4 py-6 bg-systemGray6 rounded-xl items-center">
                  <Text className="text-secondaryLabel text-center">No accounts available</Text>
                  <Text className="text-xs text-systemGray text-center mt-1">Create an account first</Text>
                </View>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                  {accounts.map((acc) => (
                    <TouchableOpacity
                      key={acc.id}
                      onPress={() => setAccountId(acc.id)}
                      className="px-4 py-3 rounded-xl border"
                      style={accountId === acc.id ? { backgroundColor: '#007AFF', borderColor: '#007AFF' } : { backgroundColor: '#F2F2F7', borderColor: 'transparent' }}
                    >
                      <Text style={accountId === acc.id ? { color: 'white', fontWeight: '600' } : { color: '#000000', fontWeight: '600' }}>
                        {acc.name}
                      </Text>
                      <Text style={accountId === acc.id ? { color: 'rgba(255,255,255,0.8)', fontSize: 12 } : { color: '#8E8E93', fontSize: 12 }}>
                        ${acc.balance.toLocaleString()}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>

            {/* Category Selector */}
            {type !== TransactionType.TRANSFER && (
              <View className="mb-6">
                <Text className="text-sm font-medium text-systemGray mb-2">Category</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                  <TouchableOpacity
                    onPress={() => setCategoryId(undefined)}
                    className="px-4 py-3 rounded-xl border"
                    style={!categoryId ? { backgroundColor: '#007AFF', borderColor: '#007AFF' } : { backgroundColor: '#F2F2F7', borderColor: 'transparent' }}
                  >
                    <Text style={!categoryId ? { color: 'white', fontWeight: '600' } : { color: '#000000' }}>None</Text>
                  </TouchableOpacity>
                  {categories
                    .filter(c => c.type === (type as unknown as string))
                    .map((cat) => (
                    <TouchableOpacity
                      key={cat.id}
                      onPress={() => setCategoryId(cat.id)}
                      className="px-4 py-3 rounded-xl border"
                      style={categoryId === cat.id ? { backgroundColor: '#007AFF', borderColor: '#007AFF' } : { backgroundColor: '#F2F2F7', borderColor: 'transparent' }}
                    >
                      <View className="flex-row items-center">
                        <View className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: cat.color }} />
                        <Text style={categoryId === cat.id ? { color: 'white', fontWeight: '600' } : { color: '#000000', fontWeight: '600' }}>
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
