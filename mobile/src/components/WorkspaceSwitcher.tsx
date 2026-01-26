import React, { useState, useMemo } from 'react';
import { View, Text, Modal, SectionList, StatusBar } from 'react-native';
import { SafeAreaView, SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { Workspace, WorkspaceRole } from '../services/api/workspaces';
import { AnimatedPressable } from './AnimatedPressable';
import { haptics } from '../utils/haptics';

const ROLE_LABELS: Record<WorkspaceRole, string> = {
  [WorkspaceRole.OWNER]: 'Owner',
  [WorkspaceRole.ADMIN]: 'Admin',
  [WorkspaceRole.EDITOR]: 'Editor',
  [WorkspaceRole.VIEWER]: 'Viewer',
};

const ROLE_COLORS: Record<WorkspaceRole, string> = {
  [WorkspaceRole.OWNER]: '#007AFF',
  [WorkspaceRole.ADMIN]: '#5856D6',
  [WorkspaceRole.EDITOR]: '#34C759',
  [WorkspaceRole.VIEWER]: '#8E8E93',
};

export const WorkspaceSwitcher: React.FC = () => {
  const { currentWorkspace, workspaces, selectWorkspace } = useWorkspace();
  const [modalVisible, setModalVisible] = useState(false);

  const sections = useMemo(() => {
    const owned = workspaces.filter(w => w.userRole === WorkspaceRole.OWNER);
    const shared = workspaces.filter(w => w.userRole !== WorkspaceRole.OWNER);

    const result = [];
    if (owned.length > 0) {
      result.push({ title: 'My Workspaces', data: owned });
    }
    if (shared.length > 0) {
      result.push({ title: 'Shared with Me', data: shared });
    }
    return result;
  }, [workspaces]);

  const handleSelect = async (workspace: Workspace) => {
    haptics.selection();
    await selectWorkspace(workspace);
    setModalVisible(false);
  };

  const handleOpenModal = () => {
    haptics.light();
    setModalVisible(true);
  };

  const isOwned = currentWorkspace?.userRole === WorkspaceRole.OWNER;

  return (
    <View className="px-4 py-2">
      <AnimatedPressable
        onPress={handleOpenModal}
        hapticType="none"
        className="flex-row items-center bg-systemGray6 px-4 py-3 rounded-xl"
      >
        <View
          className="w-10 h-10 rounded-xl items-center justify-center mr-3"
          style={{ backgroundColor: isOwned ? '#007AFF' : '#5856D6' }}
        >
          <Text className="text-white font-bold text-lg">
            {currentWorkspace?.name.charAt(0).toUpperCase() || 'W'}
          </Text>
        </View>
        <View className="flex-1">
          <View className="flex-row items-center">
            <Text className="text-xs text-systemGray font-medium" numberOfLines={1}>
              {isOwned ? 'My Workspace' : `Shared by ${currentWorkspace?.ownerEmail}`}
            </Text>
            {!isOwned && currentWorkspace && (
              <View
                className="ml-2 px-2 py-0.5 rounded-full"
                style={{ backgroundColor: ROLE_COLORS[currentWorkspace.userRole] + '20' }}
              >
                <Text
                  className="text-xs font-medium"
                  style={{ color: ROLE_COLORS[currentWorkspace.userRole] }}
                >
                  {ROLE_LABELS[currentWorkspace.userRole]}
                </Text>
              </View>
            )}
          </View>
          <Text className="text-base text-label font-semibold" numberOfLines={1}>
            {currentWorkspace?.name || 'Select Workspace'}
          </Text>
        </View>
        <Text className="text-systemBlue text-sm font-semibold">Switch</Text>
      </AnimatedPressable>

      <Modal
        animationType="slide"
        transparent={false}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <SafeAreaProvider initialMetrics={initialWindowMetrics}>
          <SafeAreaView style={{ flex: 1, backgroundColor: '#F2F2F7' }} edges={['top', 'bottom']}>
            <StatusBar barStyle="dark-content" />
            <View className="px-4 py-4 border-b border-systemGray5 bg-white flex-row items-center justify-between">
              <Text className="text-2xl font-bold text-label">Workspaces</Text>
              <AnimatedPressable onPress={() => setModalVisible(false)}>
                <Text className="text-systemBlue font-semibold text-lg">Done</Text>
              </AnimatedPressable>
            </View>

            <SectionList
              sections={sections}
              keyExtractor={(item) => item.id}
              stickySectionHeadersEnabled={false}
              renderSectionHeader={({ section: { title } }) => (
                <View className="px-4 pt-6 pb-2">
                  <Text className="text-xs font-semibold text-systemGray uppercase tracking-wide">
                    {title}
                  </Text>
                </View>
              )}
              renderItem={({ item }) => {
                const isSelected = item.id === currentWorkspace?.id;
                const isItemOwned = item.userRole === WorkspaceRole.OWNER;

                return (
                  <View className="px-4">
                    <AnimatedPressable
                      onPress={() => handleSelect(item)}
                      hapticType="none"
                      className={`flex-row items-center px-4 py-4 bg-white rounded-xl mb-2 ${
                        isSelected ? 'border-2 border-systemBlue' : ''
                      }`}
                    >
                      <View
                        className="w-12 h-12 rounded-xl items-center justify-center mr-4"
                        style={{ backgroundColor: isItemOwned ? '#007AFF' : '#5856D6' }}
                      >
                        <Text className="text-white font-bold text-xl">
                          {item.name.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                      <View className="flex-1">
                        <Text className="text-lg text-label font-semibold">{item.name}</Text>
                        <View className="flex-row items-center mt-1">
                          {isItemOwned ? (
                            <Text className="text-sm text-secondaryLabel">{item.currency}</Text>
                          ) : (
                            <>
                              <Text className="text-sm text-secondaryLabel" numberOfLines={1}>
                                {item.ownerEmail}
                              </Text>
                              <View
                                className="ml-2 px-2 py-0.5 rounded-full"
                                style={{ backgroundColor: ROLE_COLORS[item.userRole] + '20' }}
                              >
                                <Text
                                  className="text-xs font-medium"
                                  style={{ color: ROLE_COLORS[item.userRole] }}
                                >
                                  {ROLE_LABELS[item.userRole]}
                                </Text>
                              </View>
                            </>
                          )}
                        </View>
                      </View>
                      {isSelected && (
                        <View className="w-6 h-6 bg-systemBlue rounded-full items-center justify-center">
                          <Text className="text-white text-xs">✓</Text>
                        </View>
                      )}
                    </AnimatedPressable>
                  </View>
                );
              }}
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
