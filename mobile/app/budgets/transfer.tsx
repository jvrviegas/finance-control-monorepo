import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert, TouchableOpacity, ActivityIndicator, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';
import { budgetsApi, Budget } from '../../src/services/api/budgets';
import { Button, Input } from '../../src/components';

export default function BudgetTransferScreen() {
  const { currentWorkspace } = useWorkspace();
  const router = useRouter();
  
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [fromBudgetId, setFromBudgetId] = useState<string | undefined>(undefined);
  const [toBudgetId, setToBudgetId] = useState<string | undefined>(undefined);
  const [amount, setAmount] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (currentWorkspace) {
      loadBudgets();
    }
  }, [currentWorkspace]);

  const loadBudgets = async () => {
    if (!currentWorkspace) return;
    try {
      setLoading(true);
      const data = await budgetsApi.getAll(currentWorkspace.id);
      setBudgets(data);
      
      if (data.length >= 2) {
        setFromBudgetId(data[0].id);
        setToBudgetId(data[1].id);
      }
    } catch (error) {
      console.error('Error loading budgets:', error);
      Alert.alert('Error', 'Failed to load budgets');
    } finally {
      setLoading(false);
    }
  };

  const handleTransfer = async () => {
    if (!currentWorkspace) return;
    if (!fromBudgetId || !toBudgetId) {
      Alert.alert('Error', 'Please select both budgets');
      return;
    }
    if (fromBudgetId === toBudgetId) {
      Alert.alert('Error', 'Source and destination budgets must be different');
      return;
    }
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    try {
      setSubmitting(true);
      await budgetsApi.transfer(currentWorkspace.id, {
        fromBudgetId,
        toBudgetId,
        amount: parseFloat(amount),
      });
      
      Alert.alert('Success', 'Funds transferred successfully');
      router.back();
    } catch (error) {
      console.error('Error transferring funds:', error);
      Alert.alert('Error', 'Failed to transfer funds');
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
    <View className="flex-1 bg-systemBackground">
      <View className="px-4 py-6 border-b border-systemGray6 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-systemBlue text-lg">Cancel</Text>
        </TouchableOpacity>
        <Text className="text-xl font-bold text-label">Budget Transfer</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView className="flex-1 px-4 py-6">
        <View className="gap-y-6">
          <View className="items-center mb-4">
            <Text className="text-secondaryLabel mb-2">Amount to Transfer</Text>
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
            <Text className="text-sm font-semibold text-secondaryLabel mb-3 px-1">From Budget</Text>
            {budgets.length === 0 ? (
              <View className="px-4 py-6 bg-systemGray6 rounded-xl items-center">
                <Text className="text-secondaryLabel">No budgets found</Text>
              </View>
            ) : (
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false} 
                contentContainerStyle={{ gap: 8 }}
              >
                {budgets.map((b) => (
                  <TouchableOpacity
                    key={b.id}
                    onPress={() => setFromBudgetId(b.id)}
                    className="px-4 py-3 rounded-xl border"
                    style={fromBudgetId === b.id ? { backgroundColor: '#FF3B30', borderColor: '#FF3B30' } : { backgroundColor: '#F2F2F7', borderColor: 'transparent' }}
                  >
                    <Text style={fromBudgetId === b.id ? { color: 'white', fontWeight: '600' } : { color: '#000000', fontWeight: '600' }}>
                      {b.name}
                    </Text>
                    <Text style={fromBudgetId === b.id ? { color: 'rgba(255,255,255,0.8)', fontSize: 12 } : { color: '#8E8E93', fontSize: 12 }}>
                      ${(Number(b.amount) - Number(b.spent)).toLocaleString()} left
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>

          <View className="items-center">
            <Text className="text-2xl text-systemGray">↓</Text>
          </View>

          <View>
            <Text className="text-sm font-semibold text-secondaryLabel mb-3 px-1">To Budget</Text>
            {budgets.length === 0 ? (
              <View className="px-4 py-6 bg-systemGray6 rounded-xl items-center">
                <Text className="text-secondaryLabel">No budgets found</Text>
              </View>
            ) : (
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false} 
                contentContainerStyle={{ gap: 8 }}
              >
                {budgets.map((b) => (
                  <TouchableOpacity
                    key={b.id}
                    onPress={() => setToBudgetId(b.id)}
                    className="px-4 py-3 rounded-xl border"
                    style={toBudgetId === b.id ? { backgroundColor: '#34C759', borderColor: '#34C759' } : { backgroundColor: '#F2F2F7', borderColor: 'transparent' }}
                  >
                    <Text style={toBudgetId === b.id ? { color: 'white', fontWeight: '600' } : { color: '#000000', fontWeight: '600' }}>
                      {b.name}
                    </Text>
                    <Text style={toBudgetId === b.id ? { color: 'rgba(255,255,255,0.8)', fontSize: 12 } : { color: '#8E8E93', fontSize: 12 }}>
                      ${(Number(b.amount) - Number(b.spent)).toLocaleString()} left
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>

          <View className="mt-8">
            <Button
              title="Confirm Transfer"
              onPress={handleTransfer}
              loading={submitting}
              disabled={submitting || budgets.length < 2}
            />
            {budgets.length < 2 && (
              <Text className="text-systemRed text-center mt-2 text-xs">
                You need at least two budgets to perform a transfer.
              </Text>
            )}
          </View>
        </View>
        
        <View className="h-20" />
      </ScrollView>
    </View>
  );
}
