import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { invitationsApi, WorkspaceInvitation } from '../../src/services/api/invitations';
import { useAuth } from '../../src/contexts/AuthContext';
import { useWorkspace } from '../../src/contexts/WorkspaceContext';
import { Button } from '../../src/components';

export default function InvitationScreen() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { refreshWorkspaces } = useWorkspace();
  
  const [invitation, setInvitation] = useState<WorkspaceInvitation | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (token) {
      loadInvitation();
    }
  }, [token]);

  const loadInvitation = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await invitationsApi.getByToken(token);
      setInvitation(data);
    } catch (err: any) {
      console.error('Error loading invitation:', err);
      setError(err.message || 'Failed to load invitation');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async () => {
    if (!invitation) return;

    try {
      setAccepting(true);
      await invitationsApi.accept(invitation.token);
      
      // Refresh workspaces to see the new one
      await refreshWorkspaces();
      
      Alert.alert('Success', 'You have joined the workspace!', [
        { text: 'OK', onPress: () => router.replace('/(tabs)') }
      ]);
    } catch (err: any) {
      console.error('Error accepting invitation:', err);
      Alert.alert('Error', err.message || 'Failed to accept invitation');
    } finally {
      setAccepting(false);
    }
  };

  const handleLogin = () => {
    // Navigate to login - ideally we should store the return URL
    // For now, the user will have to click the link again after logging in
    // or we rely on the fact that if they login, they act as an authenticated user.
    // However, expo-router doesn't easily support "returnUrl" param in the login flow as implemented.
    // A simple prompt is:
    router.push('/login'); 
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-systemBackground">
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (error || !invitation || !invitation.workspace) {
    return (
      <SafeAreaView className="flex-1 bg-systemBackground px-6 justify-center items-center">
        <View className="w-16 h-16 bg-red-100 rounded-full items-center justify-center mb-6">
          <Text className="text-3xl">⚠️</Text>
        </View>
        <Text className="text-xl font-bold text-label text-center mb-2">Invitation Error</Text>
        <Text className="text-base text-secondaryLabel text-center mb-8">
          {error || 'Invitation details are incomplete or not found.'}
        </Text>
        <Button title="Go Home" onPress={() => router.replace('/')} variant="outline" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-systemBackground px-6 justify-center">
      <View className="items-center mb-10">
        <View className="w-20 h-20 bg-systemBlue rounded-2xl items-center justify-center mb-6 shadow-sm">
          <Text className="text-white text-4xl font-bold">
            {invitation.workspace.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        
        <Text className="text-2xl font-bold text-label text-center mb-2">
          Join Workspace
        </Text>
        <Text className="text-3xl font-bold text-systemBlue text-center mb-6">
          {invitation.workspace.name}
        </Text>
        
        <Text className="text-base text-secondaryLabel text-center mb-2">
          You have been invited by
        </Text>
        <View className="bg-systemGray6 px-4 py-2 rounded-full mb-8">
          <Text className="text-label font-semibold">
            {invitation.invitedBy?.displayName || invitation.invitedBy?.email || 'Someone'}
          </Text>
        </View>

        {!isAuthenticated ? (
          <View className="w-full">
            <Text className="text-center text-secondaryLabel mb-4">
              You need to be signed in to accept this invitation.
            </Text>
            <Button title="Sign In to Accept" onPress={handleLogin} variant="primary" />
          </View>
        ) : (
          <View className="w-full">
             <Button 
              title={accepting ? "Joining..." : "Accept Invitation"} 
              onPress={handleAccept} 
              variant="primary" 
              loading={accepting}
            />
            <View className="h-4" />
            <Button 
              title="Cancel" 
              onPress={() => router.replace('/')} 
              variant="ghost" 
              disabled={accepting}
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
