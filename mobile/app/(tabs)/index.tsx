import { View, Text } from 'react-native';

export default function AccountsScreen() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF' }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold' }}>Accounts</Text>
      <Text style={{ fontSize: 16, color: '#3C3C43', marginTop: 8 }}>
        Your bank accounts will appear here
      </Text>
    </View>
  );
}
