import { View, Text } from 'react-native';
import { Button } from '../../src/components';
import { useAuth } from '../../src/contexts/AuthContext';
import { useRouter } from 'expo-router';

export default function SettingsScreen() {
  const { signOut, user } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.replace('/login');
  };

  return (
    <View style={{ flex: 1, padding: 24, backgroundColor: '#FFFFFF' }}>
      <Text style={{ fontSize: 28, fontWeight: 'bold', marginBottom: 24 }}>Settings</Text>
      
      {user && (
        <View style={{ marginBottom: 32 }}>
          <Text style={{ fontSize: 16, color: '#3C3C43', marginBottom: 4 }}>Signed in as:</Text>
          <Text style={{ fontSize: 18, fontWeight: '600' }}>{user.displayName}</Text>
          <Text style={{ fontSize: 14, color: '#3C3C43' }}>{user.email}</Text>
        </View>
      )}

      <Button
        title="Sign Out"
        variant="destructive"
        onPress={handleSignOut}
      />
    </View>
  );
}
