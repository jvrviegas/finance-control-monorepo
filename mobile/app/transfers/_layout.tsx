import { Stack } from 'expo-router';

export default function TransfersLayout() {
  return (
    <Stack screenOptions={{ presentation: 'modal', headerShown: false }}>
      <Stack.Screen name="new" />
    </Stack>
  );
}
