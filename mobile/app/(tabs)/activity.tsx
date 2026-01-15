import React, { useMemo } from 'react';
import { View, Text, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';
import { ActivityLog } from '../../src/services/api/activityLog';
import { useActivityLog } from '../../src/hooks/useActivityLog';

export default function ActivityScreen() {
  const { currentWorkspace } = useWorkspace();
  
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isRefetching,
    refetch,
  } = useActivityLog(currentWorkspace?.id);

  const activities = useMemo(() => {
    return data?.pages.flatMap((page) => page.data) || [];
  }, [data]);

  const formatAction = (action: string) => {
    return action.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ');
  };

  const getActionColor = (action: string) => {
    if (action.includes('CREATED')) return 'text-systemGreen';
    if (action.includes('DELETED')) return 'text-systemRed';
    if (action.includes('UPDATED')) return 'text-systemBlue';
    return 'text-label';
  };

  const renderActivityItem = ({ item }: { item: ActivityLog }) => {
    const date = new Date(item.timestamp).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    return (
      <View className="px-4 py-4 border-b border-systemGray6 bg-white">
        <View className="flex-row justify-between items-start mb-1">
          <Text className={`text-sm font-bold uppercase ${getActionColor(item.action)}`}>
            {formatAction(item.action)}
          </Text>
          <Text className="text-xs text-systemGray">{date}</Text>
        </View>
        
        <Text className="text-base text-label mb-1">
          <Text className="font-semibold">{item.user?.displayName || 'Unknown User'}</Text>
          {item.action.includes('CREATED') ? ' created a new ' : 
           item.action.includes('UPDATED') ? ' updated a ' : 
           item.action.includes('DELETED') ? ' deleted a ' : ' performed an action on '}
          <Text className="font-medium text-secondaryLabel">{item.resourceType}</Text>
        </Text>

        {item.details && Object.keys(item.details).length > 0 && (
          <View className="mt-2 p-2 bg-systemGray6 rounded-lg">
            {item.details.amount && (
              <Text className="text-xs text-secondaryLabel">
                Amount: <Text className="font-semibold">${item.details.amount.toLocaleString()}</Text>
              </Text>
            )}
            {item.details.type && (
              <Text className="text-xs text-secondaryLabel capitalize">
                Type: <Text className="font-semibold">{item.details.type}</Text>
              </Text>
            )}
          </View>
        )}
      </View>
    );
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  return (
    <View className="flex-1 bg-systemBackground">
      <View className="px-4 py-4 border-b border-systemGray6">
        <Text className="text-2xl font-bold text-label">Activity Feed</Text>
      </View>

      {isLoading && !activities.length ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : (
        <FlatList
          data={activities}
          keyExtractor={(item) => item.id}
          renderItem={renderActivityItem}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor="#007AFF"
            />
          }
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-20 px-4">
              <Text className="text-secondaryLabel text-lg text-center">No activity recorded yet</Text>
              <Text className="text-systemGray text-sm text-center mt-2">
                Actions like creating transactions will appear here.
              </Text>
            </View>
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextPage ? (
              <View className="py-4">
                <ActivityIndicator size="small" color="#007AFF" />
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
}