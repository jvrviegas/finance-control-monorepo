import React, { useState, useEffect, useMemo } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context'
import { View, Text, ScrollView, Alert, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';
import { categoriesApi, CategoryType, Category } from '../../src/services/api/categories';
import { Input } from '../../src/components';
import { cn } from '../../src/lib/utils';

const COLORS = ['#007AFF', '#34C759', '#5856D6', '#FF9500', '#FF2D55', '#AF52DE', '#FF3B30', '#5AC8FA', '#FFCC00', '#8E8E93'];
const TYPE_OPTIONS = [CategoryType.EXPENSE, CategoryType.INCOME, CategoryType.TRANSFER];

export default function CategoryFormScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { currentWorkspace } = useWorkspace();
  const router = useRouter();

  const [name, setName] = useState('');
  const [type, setType] = useState<CategoryType>(CategoryType.EXPENSE);
  const [color, setColor] = useState(COLORS[0]);
  const [parentId, setParentId] = useState<string | undefined>(undefined);
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (currentWorkspace) {
      loadAllCategories();
      if (id) {
        loadCategory();
      }
    }
  }, [id, currentWorkspace]);

  const loadAllCategories = async () => {
    if (!currentWorkspace) return;
    try {
      const data = await categoriesApi.getAll(currentWorkspace.id);
      // Filter out subcategories to avoid deep nesting for now
      // and filter out the current category itself if editing
      setAllCategories(data.filter(c => !c.parentId && c.id !== id));
    } catch (error) {
      console.error('Error loading all categories:', error);
    }
  };

  const loadCategory = async () => {
    if (!currentWorkspace || !id) return;
    try {
      setLoading(true);
      const data = await categoriesApi.getOne(currentWorkspace.id, id);
      setName(data.name);
      setType(data.type);
      setColor(data.color || COLORS[0]);
      setParentId(data.parentId || undefined);
    } catch (error) {
      console.error('Error loading category:', error);
      Alert.alert('Error', 'Failed to load category');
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

    const data = {
      name,
      type,
      color,
      parentId: parentId || undefined,
    };

    // Navigate back immediately for optimistic feel
    // Real-time updates will show the new/updated category
    router.back();

    // Submit in background
    try {
      if (id) {
        await categoriesApi.update(currentWorkspace.id, id, data);
      } else {
        await categoriesApi.create(currentWorkspace.id, data);
      }
      // Success! Real-time update will show the category
    } catch (error) {
      console.error('Error saving category:', error);
      Alert.alert('Error', 'Failed to save category');
      // Real-time rollback will happen automatically
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Category',
      'Are you sure you want to delete this category? This will also delete all subcategories.',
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
              await categoriesApi.delete(currentWorkspace.id, id);
              // Success! Real-time update will remove the category
            } catch (error) {
              console.error('Error deleting category:', error);
              Alert.alert('Error', 'Failed to delete category');
              // Real-time rollback will restore the category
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
          {id ? 'Edit Category' : 'New Category'}
        </Text>
        <TouchableOpacity onPress={handleSave} disabled={submitting}>
          <Text className={`text-lg font-semibold ${submitting ? 'text-systemGray' : 'text-systemBlue'}`}>
            Save
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-4 py-6">
        <View className="items-center mb-8">
          <View
            className="w-20 h-20 rounded-full items-center justify-center mb-4"
            style={{ backgroundColor: color }}
          >
            <Text className="text-white text-3xl font-bold">
              {name ? name.charAt(0).toUpperCase() : '?'}
            </Text>
          </View>
          <Text className="text-secondaryLabel">Choose a color and name</Text>
        </View>

        <View className="space-y-6">
          <Input
            label="Category Name"
            value={name}
            onChangeText={setName}
            placeholder="e.g. Groceries, Salary, Rent"
          />

          <View>
            <Text className="text-sm font-semibold text-secondaryLabel mb-3 px-1">Type</Text>
            <View className="flex-row bg-systemGray6 p-1 rounded-xl">
              {TYPE_OPTIONS.map((t) => (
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
          </View>

          <View>
            <Text className="text-sm font-semibold text-secondaryLabel mb-3 px-1">Color</Text>
            <View className="flex-row flex-wrap">
              {COLORS.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setColor(c)}
                  className={`w-10 h-10 rounded-full m-1 items-center justify-center ${color === c ? 'border-2 border-systemGray' : ''}`}
                  style={{ backgroundColor: c }}
                >
                  {color === c && <View className="w-3 h-3 bg-white rounded-full" />}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View>
            <Text className="text-sm font-semibold text-secondaryLabel mb-3 px-1">Parent Category (Optional)</Text>
            <View className="bg-systemGray6 rounded-xl overflow-hidden">
              <TouchableOpacity
                onPress={() => setParentId(undefined)}
                className={`px-4 py-3 border-b border-systemGray5 ${!parentId ? 'bg-white' : ''}`}
              >
                <Text className={!parentId ? 'text-label font-semibold' : 'text-secondaryLabel'}>None (Root Category)</Text>
              </TouchableOpacity>
              {allCategories.map((c) => (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => setParentId(c.id)}
                  className={`px-4 py-3 border-b border-systemGray5 ${parentId === c.id ? 'bg-white' : ''}`}
                >
                  <View className="flex-row items-center">
                    <View className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: c.color }} />
                    <Text className={parentId === c.id ? 'text-label font-semibold' : 'text-secondaryLabel'}>{c.name}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {id && (
            <TouchableOpacity
              onPress={handleDelete}
              className="mt-8 py-4 items-center"
            >
              <Text className="text-systemRed font-semibold text-lg">Delete Category</Text>
            </TouchableOpacity>
          )}
        </View>

        <View className="h-20" />
      </ScrollView>
    </SafeAreaView>
  );
}
