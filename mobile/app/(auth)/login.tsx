import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, Alert } from 'react-native';
import * as AuthSession from 'expo-auth-session';
import { useAuth } from '../../src/contexts/AuthContext';
import { useGoogleAuth, exchangeCodeForToken } from '../../src/services/api/auth';
import { Button } from '../../src/components';

export default function LoginScreen() {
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

      const authData = await exchangeCodeForToken(
        code,
        request?.codeVerifier || ''
      );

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
    <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 }}>
        <View style={{ marginBottom: 48 }}>
          <Text style={{ fontSize: 36, fontWeight: 'bold', color: '#000000', marginBottom: 8 }}>
            Finance Control
          </Text>
          <Text style={{ fontSize: 16, color: '#3C3C43', textAlign: 'center' }}>
            Manage your finances with ease
          </Text>
        </View>

        <View style={{ width: '100%', maxWidth: 384 }}>
          <Text style={{ fontSize: 18, fontWeight: '600', color: '#000000', marginBottom: 24, textAlign: 'center' }}>
            Sign in to continue
          </Text>

          <Button
            title={loading ? 'Signing in...' : 'Continue with Google'}
            variant="primary"
            onPress={handleSignIn}
            disabled={!request || loading}
            loading={loading}
          />

          {loading && (
            <View style={{ marginTop: 24 }}>
              <ActivityIndicator size="large" color="#007AFF" />
            </View>
          )}
        </View>

        <View style={{ position: 'absolute', bottom: 48 }}>
          <Text style={{ fontSize: 12, color: '#3C3C4399', textAlign: 'center' }}>
            By continuing, you agree to our Terms of Service{'\n'}
            and Privacy Policy
          </Text>
        </View>
      </View>
    </View>
  );
}
