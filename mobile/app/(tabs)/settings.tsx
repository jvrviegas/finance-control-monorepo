import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Button, WorkspaceSwitcher } from '../../src/components';
import { useAuth } from '../../src/contexts/AuthContext';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';
import { WorkspaceRole } from '../../src/services/api/workspaces';
import { useRouter } from 'expo-router';

export default function SettingsScreen() {
  const { signOut, user } = useAuth();
  const { currentUserRole } = useWorkspace();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.replace('/login');
  };

  const SettingRow = ({ title, onPress, color = '#007AFF' }: { title: string, onPress: () => void, color?: string }) => (
    <TouchableOpacity 
      onPress={onPress}
      className="flex-row items-center py-4 border-b border-systemGray6"
    >
      <View className="w-8 h-8 rounded-lg items-center justify-center mr-3" style={{ backgroundColor: color }}>
        <Text className="text-white font-bold">{title.charAt(0)}</Text>
      </View>
      <Text className="flex-1 text-lg text-label">{title}</Text>
      <Text className="text-systemGray text-xl">›</Text>
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-systemBackground">
      <ScrollView className="flex-1">
        <View className="px-4 py-6">
          <Text className="text-3xl font-bold text-label mb-6">Settings</Text>
          
          <WorkspaceSwitcher />

          <View className="mt-8 mb-4">
            <Text className="text-xs font-semibold text-systemGray uppercase px-1 mb-2">Account</Text>
            <View className="bg-systemGray6 p-4 rounded-2xl flex-row items-center">
              <View className="w-12 h-12 bg-systemBlue rounded-full items-center justify-center mr-4">
                <Text className="text-white text-xl font-bold">{user?.displayName?.charAt(0) || 'U'}</Text>
              </View>
              <View className="flex-1">
                <Text className="text-lg text-label font-semibold">{user?.displayName}</Text>
                <Text className="text-sm text-secondaryLabel">{user?.email}</Text>
              </View>
            </View>
          </View>

          {currentUserRole && currentUserRole !== WorkspaceRole.VIEWER && (
            <View className="mt-8">
              <Text className="text-xs font-semibold text-systemGray uppercase px-1 mb-2">Workspace Management</Text>
              <View className="bg-systemBackground border-t border-systemGray6">
                <SettingRow title="Categories" color="#34C759" onPress={() => router.push('/categories')} />
                <SettingRow title="Budgets" color="#FF9500" onPress={() => router.push('/budgets?from=settings')} />
                <SettingRow title="Recurring" color="#AF52DE" onPress={() => router.push('/recurring')} />
                <SettingRow title="Transfer Funds" color="#5856D6" onPress={() => router.push('/transfers/new')} />
                {(currentUserRole === WorkspaceRole.OWNER || currentUserRole === WorkspaceRole.ADMIN) && (
                  <SettingRow title="Members" color="#8E8E93" onPress={() => router.push('/workspaces/members')} />
                )}
              </View>
            </View>
          )}

          <View className="mt-12 mb-10">
            <Button
              title="Sign Out"
              variant="destructive"
              onPress={handleSignOut}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}