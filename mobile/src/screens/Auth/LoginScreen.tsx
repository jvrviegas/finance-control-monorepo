import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, Alert } from 'react-native';
import * as AuthSession from 'expo-auth-session';
import { useAuth } from '../../contexts/AuthContext';
import { useGoogleAuth, exchangeCodeForToken } from '../../services/api/auth';
import { Button } from '../../components';

export const LoginScreen = () => {
  const { signIn } = useAuth();
  const { request, response, promptAsync } = useGoogleAuth();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (response?.type === 'success') {
      handleGoogleResponse(response);
    } else if (response?.type === 'error') {
      Alert.alert('Error', 'Authentication failed. Please try again.');
      setLoading(false);
    } else if (response?.type === 'cancel') {
      setLoading(false);
    }
  }, [response]);

  const handleGoogleResponse = async (response: AuthSession.AuthSessionResult) => {
    if (response.type !== 'success') return;

    try {
      setLoading(true);
      const { params } = response;
      const code = params.code;

      if (!code) {
        throw new Error('No authorization code received');
      }

      // Exchange code for token with our backend
      const authData = await exchangeCodeForToken(
        code,
        request?.codeVerifier || ''
      );

      // Save auth data
      await signIn(authData.accessToken, authData.user);
    } catch (error) {
      console.error('Auth error:', error);
      Alert.alert(
        'Authentication Error',
        'Failed to sign in. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async () => {
    try {
      setLoading(true);
      await promptAsync();
    } catch (error) {
      console.error('Sign in error:', error);
      Alert.alert('Error', 'Failed to initiate sign in');
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-systemBackground">
      <View className="flex-1 justify-center items-center px-8">
        {/* Logo/App Name */}
        <View className="mb-12">
          <Text className="text-4xl font-bold text-label mb-2">
            Finance Control
          </Text>
          <Text className="text-base text-secondaryLabel text-center">
            Manage your finances with ease
          </Text>
        </View>

        {/* Sign In Section */}
        <View className="w-full max-w-sm">
          <Text className="text-lg font-semibold text-label mb-6 text-center">
            Sign in to continue
          </Text>

          <Button
            variant="primary"
            onPress={handleSignIn}
            disabled={!request || loading}
            loading={loading}
          >
            {loading ? 'Signing in...' : 'Continue with Google'}
          </Button>

          {loading && (
            <View className="mt-6">
              <ActivityIndicator size="large" color="#007AFF" />
            </View>
          )}
        </View>

        {/* Footer */}
        <View className="absolute bottom-12">
          <Text className="text-xs text-tertiaryLabel text-center">
            By continuing, you agree to our Terms of Service{'\n'}
            and Privacy Policy
          </Text>
        </View>
      </View>
    </View>
  );
};
