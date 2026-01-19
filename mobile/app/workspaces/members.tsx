import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, ActivityIndicator, ActionSheetIOS, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';
import { useAuth } from '../../src/contexts/AuthContext';
import { membersApi, WorkspaceMember } from '../../src/services/api/members';
import { WorkspaceRole } from '../../src/services/api/workspaces';
import { MemberAvatar } from '../../src/components';

export default function MembersScreen() {
  const router = useRouter();
  const { currentWorkspace, currentUserRole } = useWorkspace();
  const { user } = useAuth();
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [loading, setLoading] = useState(true);

  const canManageMembers = currentUserRole === WorkspaceRole.OWNER || currentUserRole === WorkspaceRole.ADMIN;
  const canChangeRoles = currentUserRole === WorkspaceRole.OWNER;

  useEffect(() => {
    if (currentWorkspace) {
      loadMembers();
    }
  }, [currentWorkspace]);

  const loadMembers = async () => {
    if (!currentWorkspace) return;
    try {
      setLoading(true);
      const data = await membersApi.getAll(currentWorkspace.id);
      setMembers(data);
    } catch (error) {
      console.error('Error loading members:', error);
      Alert.alert('Error', 'Failed to load members');
    } finally {
      setLoading(false);
    }
  };

  const handleMemberOptions = (member: WorkspaceMember) => {
    // Only show options if user is not modifying themselves and has permissions
    if (member.userId === user?.id) return;
    if (!canManageMembers) return;

    const options: string[] = ['Cancel'];
    const actions: (() => void)[] = [];

    if (canChangeRoles) {
      options.push('Change Role');
      actions.push(() => promptRoleChange(member));
    }

    if (canManageMembers) {
      options.push('Remove Member');
      actions.push(() => confirmRemove(member));
    }

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options,
          destructiveButtonIndex: options.length - 1,
          cancelButtonIndex: 0,
        },
        (buttonIndex) => {
          if (buttonIndex > 0 && buttonIndex <= actions.length) {
            actions[buttonIndex - 1]();
          }
        }
      );
    } else {
      const buttons: { text: string; onPress?: () => void; style?: 'default' | 'cancel' | 'destructive' }[] = [
        { text: 'Cancel', style: 'cancel' }
      ];

      if (canChangeRoles) {
        buttons.push({ text: 'Change Role', onPress: () => promptRoleChange(member) });
      }

      if (canManageMembers) {
        buttons.push({
          text: 'Remove Member',
          onPress: () => confirmRemove(member),
          style: 'destructive'
        });
      }

      Alert.alert(
        'Manage Member',
        `What would you like to do with ${member.user.displayName}?`,
        buttons
      );
    }
  };

  const promptRoleChange = (member: WorkspaceMember) => {
    const roles = [WorkspaceRole.ADMIN, WorkspaceRole.EDITOR, WorkspaceRole.VIEWER];
    
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Cancel', ...roles.map(r => r.charAt(0).toUpperCase() + r.slice(1))],
          cancelButtonIndex: 0,
        },
        (buttonIndex) => {
          if (buttonIndex > 0) {
            handleChangeRole(member, roles[buttonIndex - 1]);
          }
        }
      );
    } else {
      Alert.alert('Role Change', 'Select a new role', roles.map(role => ({
        text: role.toUpperCase(),
        onPress: () => handleChangeRole(member, role)
      })));
    }
  };

  const handleChangeRole = async (member: WorkspaceMember, newRole: WorkspaceRole) => {
    if (!currentWorkspace) return;
    try {
      await membersApi.updateRole(currentWorkspace.id, member.userId, newRole);
      Alert.alert('Success', 'Role updated');
      loadMembers();
    } catch (error) {
      console.error('Error updating role:', error);
      Alert.alert('Error', 'Failed to update role');
    }
  };

  const confirmRemove = (member: WorkspaceMember) => {
    Alert.alert(
      'Remove Member',
      `Are you sure you want to remove ${member.user.displayName} from this workspace?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: async () => {
            if (!currentWorkspace) return;
            try {
              await membersApi.remove(currentWorkspace.id, member.userId);
              loadMembers();
            } catch (error) {
              console.error('Error removing member:', error);
              Alert.alert('Error', 'Failed to remove member');
            }
          }
        }
      ]
    );
  };

  const renderMemberItem = ({ item }: { item: WorkspaceMember }) => {
    const isMe = item.userId === user?.id;
    const canInteract = !isMe && canManageMembers;
    return (
      <TouchableOpacity
        onPress={() => handleMemberOptions(item)}
        disabled={!canInteract}
        className="flex-row items-center px-4 py-4 border-b border-systemGray6 bg-white"
      >
        <View className="mr-3">
          <MemberAvatar 
            userId={item.userId}
            name={item.user.displayName || 'User'} 
            avatarUrl={item.user.photoUrl}
          />
        </View>
        <View className="flex-1">
          <Text className="text-base font-semibold text-label">
            {item.user.displayName} {isMe && '(You)'}
          </Text>
          <Text className="text-sm text-secondaryLabel">{item.user.email}</Text>
        </View>
        <Text className="text-sm text-systemGray font-medium capitalize">
          {item.role}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View className="flex-1 bg-systemBackground">
      <View className="px-4 py-4 border-b border-systemGray6 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.replace('/(tabs)/settings')}>
          <Text className="text-systemBlue text-lg">Back</Text>
        </TouchableOpacity>
        <Text className="text-lg font-bold text-label">Members</Text>
        {canManageMembers ? (
          <TouchableOpacity onPress={() => router.push('/workspaces/invite')}>
            <Text className="text-systemBlue text-lg">Invite</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 50 }} />
        )}
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : (
        <FlatList
          data={members}
          keyExtractor={(item) => item.id}
          renderItem={renderMemberItem}
          ListEmptyComponent={
            <View className="p-8 items-center">
              <Text className="text-secondaryLabel">No members found</Text>
            </View>
          }
        />
      )}
    </View>
  );
}