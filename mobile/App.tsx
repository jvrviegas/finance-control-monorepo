import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import './global.css';

export default function App() {
  return (
    <View className="flex-1 bg-white items-center justify-center">
      <Text className="text-2xl font-bold text-systemBlue">
        Finance Control
      </Text>
      <Text className="text-base text-systemGray mt-2">
        Track your finances with ease
      </Text>
      <StatusBar style="auto" />
    </View>
  );
}
