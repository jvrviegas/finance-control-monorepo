import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, FlatList, StatusBar } from 'react-native';
import { SafeAreaView, SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { Workspace } from '../services/api/workspaces';

export const WorkspaceSwitcher: React.FC = () => {
  const { currentWorkspace, workspaces, selectWorkspace } = useWorkspace();
  const [modalVisible, setModalVisible] = useState(false);

  const handleSelect = async (workspace: Workspace) => {
    await selectWorkspace(workspace);
    setModalVisible(false);
  };

  return (
    <View className="px-4 py-2">
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        className="flex-row items-center bg-systemGray6 px-4 py-2 rounded-xl"
      >
        <View className="w-8 h-8 bg-systemBlue rounded-lg items-center justify-center mr-3">
          <Text className="text-white font-bold">
            {currentWorkspace?.name.charAt(0).toUpperCase() || 'W'}
          </Text>
        </View>
        <View className="flex-1">
          <Text className="text-xs text-systemGray font-medium">Workspace</Text>
          <Text className="text-base text-label font-semibold" numberOfLines={1}>
            {currentWorkspace?.name || 'Select Workspace'}
          </Text>
        </View>
        <Text className="text-systemBlue text-xs font-semibold">Switch</Text>
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={false}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <SafeAreaProvider initialMetrics={initialWindowMetrics}>
          <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }} edges={['top', 'bottom']}>
            <StatusBar barStyle="dark-content" />
            <View className="px-4 py-6 border-b border-systemGray6 flex-row items-center justify-between">
              <Text className="text-2xl font-bold text-label">My Workspaces</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text className="text-systemBlue font-semibold text-lg">Done</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={workspaces}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => handleSelect(item)}
                  className={`flex-row items-center px-4 py-4 border-b border-systemGray6 ${
                    item.id === currentWorkspace?.id ? 'bg-systemGray6' : ''
                  }`}
                >
                  <View className="w-10 h-10 bg-systemBlue rounded-xl items-center justify-center mr-4">
                    <Text className="text-white font-bold text-lg">
                      {item.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-lg text-label font-semibold">{item.name}</Text>
                    <Text className="text-sm text-secondaryLabel">{item.currency}</Text>
                  </View>
                  {item.id === currentWorkspace?.id && (
                    <View className="w-3 h-3 bg-systemGreen rounded-full" />
                  )}
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <View className="px-4 py-10 items-center">
                  <Text className="text-secondaryLabel">No workspaces found</Text>
                </View>
              }
            />
          </SafeAreaView>
        </SafeAreaProvider>
      </Modal>
    </View>
  );
};