import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, KeyboardAvoidingView, Platform, ActivityIndicator, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';
import { transactionsApi, TransactionType } from '../../src/services/api/transactions';
import { bankAccountsApi, BankAccount } from '../../src/services/api/bankAccounts';
import { Input, Button } from '../../src/components';

export default function NewTransferScreen() {
  const router = useRouter();
  const { currentWorkspace } = useWorkspace();
  
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('Transfer');
  const [fromAccountId, setFromAccountId] = useState<string | undefined>(undefined);
  const [toAccountId, setToAccountId] = useState<string | undefined>(undefined);
  
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (currentWorkspace) {
      loadAccounts();
    }
  }, [currentWorkspace]);

  const loadAccounts = async () => {
    if (!currentWorkspace) return;
    try {
      setLoading(true);
      const data = await bankAccountsApi.getAll(currentWorkspace.id);
      setAccounts(data);
      
      if (data.length >= 2) {
        setFromAccountId(data[0].id);
        setToAccountId(data[1].id);
      }
    } catch (error) {
      console.error('Error loading accounts:', error);
      Alert.alert('Error', 'Failed to load accounts');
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
    if (!fromAccountId || !toAccountId) {
      Alert.alert('Error', 'Please select both accounts');
      return;
    }
    if (fromAccountId === toAccountId) {
      Alert.alert('Error', 'Source and destination accounts must be different');
      return;
    }

    try {
      setSubmitting(true);
      await transactionsApi.create(currentWorkspace.id, {
        amount: parseFloat(amount),
        description,
        type: TransactionType.TRANSFER,
        date: new Date().toISOString(),
        accountId: fromAccountId,
        toAccountId: toAccountId,
      });
      router.back();
    } catch (error) {
      console.error('Error creating transfer:', error);
      Alert.alert('Error', 'Failed to create transfer');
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
        <TouchableOpacity onPress={() => router.replace('/(tabs)/settings')}>
          <Text className="text-systemBlue text-lg">Cancel</Text>
        </TouchableOpacity>
        <Text className="text-lg font-bold text-label">New Transfer</Text>
        <View style={{ width: 50 }} />
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView className="flex-1 px-4 py-6">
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
            {/* From Account */}
            <View className="mb-6">
              <Text className="text-sm font-medium text-systemGray mb-2">From Account</Text>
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
                      onPress={() => setFromAccountId(acc.id)}
                      className="px-4 py-3 rounded-xl border"
                      style={fromAccountId === acc.id ? { backgroundColor: '#FF3B30', borderColor: '#FF3B30' } : { backgroundColor: '#F2F2F7', borderColor: 'transparent' }}
                    >
                      <Text style={fromAccountId === acc.id ? { color: 'white', fontWeight: '600' } : { color: '#000000', fontWeight: '600' }}>
                        {acc.name}
                      </Text>
                      <Text style={fromAccountId === acc.id ? { color: 'rgba(255,255,255,0.8)', fontSize: 12 } : { color: '#8E8E93', fontSize: 12 }}>
                        ${acc.balance.toLocaleString()}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>

            {/* Arrow Icon */}
            <View className="items-center mb-6">
              <Text className="text-2xl text-systemGray">↓</Text>
            </View>

            {/* To Account */}
            <View className="mb-6">
              <Text className="text-sm font-medium text-systemGray mb-2">To Account</Text>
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
                      onPress={() => setToAccountId(acc.id)}
                      className="px-4 py-3 rounded-xl border"
                      style={toAccountId === acc.id ? { backgroundColor: '#34C759', borderColor: '#34C759' } : { backgroundColor: '#F2F2F7', borderColor: 'transparent' }}
                    >
                      <Text style={toAccountId === acc.id ? { color: 'white', fontWeight: '600' } : { color: '#000000', fontWeight: '600' }}>
                        {acc.name}
                      </Text>
                      <Text style={toAccountId === acc.id ? { color: 'rgba(255,255,255,0.8)', fontSize: 12 } : { color: '#8E8E93', fontSize: 12 }}>
                        ${acc.balance.toLocaleString()}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>

            <Input
              label="Description"
              value={description}
              onChangeText={setDescription}
              placeholder="e.g. Savings transfer"
            />
          </View>
        </ScrollView>

        <View className="p-4 bg-systemBackground border-t border-systemGray6">
          <Button
            title="Transfer Funds"
            onPress={handleSubmit}
            loading={submitting}
            disabled={submitting}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
