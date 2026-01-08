import { View } from 'react-native';

/**
 * Dummy screen for the "Add" tab.
 * This screen is never actually shown because the tabPress event is prevented
 * in the _layout.tsx file, and the custom tabBarButton navigates to /transactions/new instead.
 */
export default function AddScreen() {
  return <View />;
}
