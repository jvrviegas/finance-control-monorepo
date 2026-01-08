import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';
import { budgetsApi, BudgetPeriod } from '../../src/services/api/budgets';
import { categoriesApi, Category } from '../../src/services/api/categories';
import { Button, Input } from '../../src/components';

const COLORS = ['#007AFF', '#34C759', '#5856D6', '#FF9500', '#FF2D55', '#AF52DE', '#FF3B30', '#5AC8FA', '#FFCC00', '#8E8E93'];
const PERIOD_OPTIONS = [BudgetPeriod.WEEKLY, BudgetPeriod.MONTHLY, BudgetPeriod.YEARLY];

export default function BudgetFormScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { currentWorkspace } = useWorkspace();
  const router = useRouter();
  
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [period, setPeriod] = useState<BudgetPeriod>(BudgetPeriod.MONTHLY);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [categoryId, setCategoryId] = useState<string | undefined>(undefined);
  const [color, setColor] = useState(COLORS[0]);
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (currentWorkspace) {
      loadCategories();
      if (id) {
        loadBudget();
      }
    }
  }, [id, currentWorkspace]);

  const loadCategories = async () => {
    if (!currentWorkspace) return;
    try {
      const data = await categoriesApi.getAll(currentWorkspace.id);
      setCategories(data);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const loadBudget = async () => {
    if (!currentWorkspace || !id) return;
    try {
      setLoading(true);
      const data = await budgetsApi.getOne(currentWorkspace.id, id);
      setName(data.name);
      setAmount(data.amount.toString());
      setPeriod(data.period);
      setStartDate(data.startDate.split('T')[0]);
      setCategoryId(data.categoryId || undefined);
      setColor(data.color || COLORS[0]);
    } catch (error) {
      console.error('Error loading budget:', error);
      Alert.alert('Error', 'Failed to load budget');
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
    if (!amount || isNaN(parseFloat(amount))) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    const data = {
      name,
      amount: parseFloat(amount),
      period,
      startDate,
      categoryId: categoryId || undefined,
      color,
      active: true,
    };

    // Navigate back immediately for optimistic feel
    // Real-time updates will show the new/updated budget
    router.back();

    // Submit in background
    try {
      if (id) {
        await budgetsApi.update(currentWorkspace.id, id, data);
      } else {
        await budgetsApi.create(currentWorkspace.id, data);
      }
      // Success! Real-time update will show the budget
    } catch (error) {
      console.error('Error saving budget:', error);
      Alert.alert('Error', 'Failed to save budget');
      // Real-time rollback will happen automatically
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Budget',
      'Are you sure you want to delete this budget?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            if (!currentWorkspace || !id) return;
            
            // Navigate back immediately for optimistic feel
            router.back();
            
            // Delete in background
            try {
              await budgetsApi.delete(currentWorkspace.id, id);
              // Success! Real-time update will remove the budget
            } catch (error) {
              console.error('Error deleting budget:', error);
              Alert.alert('Error', 'Failed to delete budget');
              // Real-time rollback will restore the budget
            }
          }
        },
      ]
    );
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
      <View className="px-4 py-6 border-b border-systemGray6 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-systemBlue text-lg">Cancel</Text>
        </TouchableOpacity>
        <Text className="text-xl font-bold text-label">
          {id ? 'Edit Budget' : 'New Budget'}
        </Text>
        <TouchableOpacity onPress={handleSave} disabled={submitting}>
          <Text className={`text-lg font-semibold ${submitting ? 'text-systemGray' : 'text-systemBlue'}`}>
            Save
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-4 py-6">
        <View className="space-y-6">
          <Input
            label="Budget Name"
            value={name}
            onChangeText={setName}
            placeholder="e.g. Monthly Groceries"
          />

          <Input
            label="Amount"
            value={amount}
            onChangeText={setAmount}
            placeholder="0.00"
            keyboardType="decimal-pad"
          />

          <View>
            <Text className="text-sm font-semibold text-secondaryLabel mb-3 px-1">Period</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row bg-systemGray6 p-1 rounded-xl">
              {PERIOD_OPTIONS.map((p) => (
                <TouchableOpacity
                  key={p}
                  onPress={() => setPeriod(p)}
                  className="px-4 py-2 rounded-lg items-center"
                  style={period === p ? { backgroundColor: 'white' } : undefined}
                >
                  <Text 
                    className="capitalize"
                    style={period === p ? { color: '#000000', fontWeight: '600' } : { color: '#8E8E93' }}
                  >
                    {p}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View>
            <Text className="text-sm font-semibold text-secondaryLabel mb-3 px-1">Category (Optional)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="space-x-2">
              <TouchableOpacity
                onPress={() => setCategoryId(undefined)}
                className="px-4 py-2 rounded-full border"
                style={!categoryId ? { backgroundColor: '#007AFF', borderColor: '#007AFF' } : { backgroundColor: 'transparent', borderColor: '#C6C6C8' }}
              >
                <Text style={!categoryId ? { color: 'white', fontWeight: '600' } : { color: '#000000' }}>All Categories</Text>
              </TouchableOpacity>
              {categories.map((c) => (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => setCategoryId(c.id)}
                  className="px-4 py-2 rounded-full border"
                  style={categoryId === c.id ? { backgroundColor: '#007AFF', borderColor: '#007AFF' } : { backgroundColor: 'transparent', borderColor: '#C6C6C8' }}
                >
                  <Text style={categoryId === c.id ? { color: 'white', fontWeight: '600' } : { color: '#000000' }}>{c.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View>
            <Text className="text-sm font-semibold text-secondaryLabel mb-3 px-1">Color</Text>
            <View className="flex-row flex-wrap">
              {COLORS.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setColor(c)}
                  className="w-10 h-10 rounded-full m-1 items-center justify-center"
                  style={color === c ? { backgroundColor: c, borderWidth: 2, borderColor: '#8E8E93' } : { backgroundColor: c }}
                >
                  {color === c && <View className="w-3 h-3 bg-white rounded-full" />}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {id && (
            <TouchableOpacity 
              onPress={handleDelete}
              className="mt-8 py-4 items-center"
            >
              <Text className="text-systemRed font-semibold text-lg">Delete Budget</Text>
            </TouchableOpacity>
          )}
        </View>
        
        <View className="h-20" />
      </ScrollView>
    </SafeAreaView>
  );
}
