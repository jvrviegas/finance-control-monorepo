import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import * as Crypto from 'expo-crypto';

WebBrowser.maybeCompleteAuthSession();

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

// For Expo Go, use this redirect URI
const redirectUri = AuthSession.makeRedirectUri({
  scheme: 'financecontrol',
  path: 'auth/callback',
});

interface AuthResponse {
  accessToken: string;
  user: {
    id: string;
    email: string;
    name: string;
    picture?: string;
  };
}

export const useGoogleAuth = () => {
  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '',
      redirectUri,
      scopes: ['openid', 'profile', 'email'],
      responseType: AuthSession.ResponseType.Code,
      usePKCE: true,
      extraParams: {
        access_type: 'offline',
      },
    },
    {
      authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
    }
  );

  return { request, response, promptAsync };
};

export const exchangeCodeForToken = async (
  code: string,
  codeVerifier: string
): Promise<AuthResponse> => {
  try {
    // Exchange the authorization code with our backend
    const response = await fetch(`${API_URL}/auth/google/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        code,
        redirectUri,
        codeVerifier,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to authenticate with backend');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Token exchange error:', error);
    throw error;
  }
};

export const signInWithGoogle = async (): Promise<AuthResponse | null> => {
  try {
    // This will be called from the component using the hook
    // The actual implementation will be in the LoginScreen
    return null;
  } catch (error) {
    console.error('Google Sign-In error:', error);
    throw error;
  }
};
