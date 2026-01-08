import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, ActivityIndicator, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';
import { invitationsApi, WorkspaceInvitation } from '../../src/services/api/invitations';
import { WorkspaceRole } from '../../src/services/api/workspaces';
import { Input, Button, Card } from '../../src/components';

const ROLE_OPTIONS = [WorkspaceRole.ADMIN, WorkspaceRole.EDITOR, WorkspaceRole.VIEWER];

export default function InviteMembersScreen() {
  const router = useRouter();
  const { currentWorkspace } = useWorkspace();
  
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<WorkspaceRole>(WorkspaceRole.VIEWER);
  const [invitations, setInvitations] = useState<WorkspaceInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (currentWorkspace) {
      loadInvitations();
    }
  }, [currentWorkspace]);

  const loadInvitations = async () => {
    if (!currentWorkspace) return;
    try {
      setLoading(true);
      const data = await invitationsApi.getAll(currentWorkspace.id);
      setInvitations(data);
    } catch (error) {
      console.error('Error loading invitations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async () => {
    if (!currentWorkspace) return;
    if (!email.trim() || !email.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    try {
      setSubmitting(true);
      await invitationsApi.create(currentWorkspace.id, {
        email: email.trim().toLowerCase(),
        role,
      });
      setEmail('');
      Alert.alert('Success', `Invitation sent to ${email}`);
      loadInvitations();
    } catch (error) {
      console.error('Error sending invitation:', error);
      Alert.alert('Error', 'Failed to send invitation. They might already be invited.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelInvite = async (id: string) => {
    if (!currentWorkspace) return;
    try {
      await invitationsApi.remove(currentWorkspace.id, id);
      loadInvitations();
    } catch (error) {
      console.error('Error removing invitation:', error);
      Alert.alert('Error', 'Failed to cancel invitation');
    }
  };

  const renderInvitationItem = ({ item }: { item: WorkspaceInvitation }) => (
    <View className="flex-row items-center px-4 py-3 border-b border-systemGray6">
      <View className="flex-1">
        <Text className="text-base font-semibold text-label">{item.email}</Text>
        <Text className="text-sm text-secondaryLabel capitalize">{item.role} • {item.status}</Text>
      </View>
      <TouchableOpacity onPress={() => handleCancelInvite(item.id)}>
        <Text className="text-systemRed text-sm font-medium">Cancel</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-systemBackground">
      <View className="px-4 py-4 border-b border-systemGray6 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.push('/workspaces/members')}>
          <Text className="text-systemBlue text-lg">Back</Text>
        </TouchableOpacity>
        <Text className="text-lg font-bold text-label">Invite Members</Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView className="flex-1">
        <View className="p-4">
          <Text className="text-2xl font-bold text-label mb-2">Add someone</Text>
          <Text className="text-secondaryLabel mb-6">
            They will receive an email with a link to join this workspace.
          </Text>

          <View className="space-y-4">
            <Input
              label="Email Address"
              value={email}
              onChangeText={setEmail}
              placeholder="friend@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <View>
              <Text className="text-sm font-medium text-systemGray mb-2">Role</Text>
              <View className="flex-row bg-systemGray6 p-1 rounded-xl">
                {ROLE_OPTIONS.map((r) => (
                  <TouchableOpacity
                    key={r}
                    onPress={() => setRole(r)}
                    className="flex-1 py-2 rounded-lg items-center"
                    style={role === r ? { backgroundColor: 'white' } : undefined}
                  >
                    <Text 
                      className="capitalize"
                      style={role === r ? { color: '#000000', fontWeight: '600' } : { color: '#8E8E93' }}
                    >
                      {r}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text className="text-xs text-secondaryLabel mt-2 px-1">
                {role === WorkspaceRole.ADMIN && 'Can manage members and all settings.'}
                {role === WorkspaceRole.EDITOR && 'Can add/edit transactions and accounts.'}
                {role === WorkspaceRole.VIEWER && 'Can only view data.'}
              </Text>
            </View>

            <Button
              title="Send Invitation"
              onPress={handleInvite}
              loading={submitting}
              disabled={submitting}
            />
          </View>
        </View>

        <View className="mt-8">
          <View className="px-4 py-2 bg-systemGray6">
            <Text className="text-sm font-semibold text-secondaryLabel uppercase">Pending Invitations</Text>
          </View>
          
          {loading ? (
            <ActivityIndicator className="mt-4" />
          ) : (
            <FlatList
              data={invitations}
              scrollEnabled={false}
              keyExtractor={(item) => item.id}
              renderItem={renderInvitationItem}
              ListEmptyComponent={
                <View className="p-8 items-center">
                  <Text className="text-secondaryLabel italic">No pending invitations</Text>
                </View>
              }
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
