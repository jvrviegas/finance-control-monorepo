import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';
import { Category, categoriesApi, CategoryType } from '../../src/services/api/categories';
import { Card } from '../../src/components';
import { useRealtimeUpdates } from '../../src/hooks/useRealtimeUpdates';

export default function CategoriesScreen() {
  const { currentWorkspace } = useWorkspace();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (currentWorkspace) {
      loadCategories();
    }
  }, [currentWorkspace]);

  // Real-time updates
  useRealtimeUpdates({
    resourceType: 'category',
    onCreated: (category) => {
      console.log('📡 New category created:', category.name);
      setCategories((prev) => [...prev, category]);
    },
    onUpdated: (category) => {
      console.log('📡 Category updated:', category.name);
      setCategories((prev) => prev.map((c) => (c.id === category.id ? category : c)));
    },
    onDeleted: (data) => {
      console.log('📡 Category deleted:', data.id);
      setCategories((prev) => prev.filter((c) => c.id !== data.id));
    },
  });

  const loadCategories = async () => {
    if (!currentWorkspace) return;
    try {
      setLoading(true);
      const data = await categoriesApi.getAll(currentWorkspace.id, true);
      setCategories(data);
    } catch (error) {
      console.error('Error loading categories:', error);
      Alert.alert('Error', 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const renderCategoryItem = ({ item }: { item: Category }) => (
    <View key={item.id}>
      <TouchableOpacity
        onPress={() => router.push(`/categories/form?id=${item.id}`)}
        className="flex-row items-center px-4 py-4 border-b border-systemGray6"
      >
        <View 
          className="w-10 h-10 rounded-full items-center justify-center mr-4"
          style={{ backgroundColor: item.color || '#007AFF' }}
        >
          <Text className="text-white font-bold">{item.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-lg text-label font-semibold">{item.name}</Text>
          <Text className="text-sm text-secondaryLabel capitalize">{item.type}</Text>
        </View>
        <Text className="text-systemBlue">Edit</Text>
      </TouchableOpacity>
      
      {/* Render children */}
      {item.children && item.children.length > 0 && (
        <View className="pl-8 bg-systemGray6/30">
          {item.children.map((child) => (
            <TouchableOpacity
              key={child.id}
              onPress={() => router.push(`/categories/form?id=${child.id}`)}
              className="flex-row items-center px-4 py-3 border-b border-systemGray6"
            >
              <View 
                className="w-8 h-8 rounded-full items-center justify-center mr-3"
                style={{ backgroundColor: child.color || '#007AFF', opacity: 0.8 }}
              >
                <Text className="text-white text-xs font-bold">{child.name.charAt(0).toUpperCase()}</Text>
              </View>
              <View className="flex-1">
                <Text className="text-base text-label font-medium">{child.name}</Text>
              </View>
              <Text className="text-systemBlue text-xs">Edit</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-systemBackground">
      <View className="px-4 py-6 border-b border-systemGray6 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.replace('/(tabs)/settings')}>
          <Text className="text-systemBlue text-lg">Back</Text>
        </TouchableOpacity>
        <Text className="text-2xl font-bold text-label">Categories</Text>
        <TouchableOpacity 
          onPress={() => router.push('/categories/form')}
          className="bg-systemBlue px-4 py-2 rounded-full"
        >
          <Text className="text-white font-semibold">+ Add</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : (
        <FlatList
          data={categories}
          keyExtractor={(item) => item.id}
          renderItem={renderCategoryItem}
          ListEmptyComponent={
            <View className="px-4 py-10 items-center">
              <Text className="text-secondaryLabel">No categories found</Text>
              <Text className="text-systemBlue mt-2" onPress={loadCategories}>Tap to retry</Text>
            </View>
          }
          onRefresh={loadCategories}
          refreshing={loading}
        />
      )}
    </SafeAreaView>
  );
}
