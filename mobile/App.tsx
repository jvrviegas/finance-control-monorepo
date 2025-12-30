import { StatusBar } from 'expo-status-bar';
import { Text, View, ScrollView } from 'react-native';
import { Button, Card, Input } from './src/components';
import './global.css';

export default function App() {
  return (
    <View className="flex-1 bg-systemGroupedBackground">
      <StatusBar style="auto" />
      <ScrollView className="flex-1" contentContainerClassName="p-4">
        <View className="mb-6">
          <Text className="text-3xl font-bold text-label mb-2">
            Finance Control
          </Text>
          <Text className="text-base text-secondaryLabel">
            iOS-style design system showcase
          </Text>
        </View>

        {/* Buttons Section */}
        <Card style={{ marginBottom: 16 }}>
          <Text className="text-lg font-semibold text-label mb-4">
            Buttons
          </Text>
          <View className="gap-3">
            <Button title="Primary Button" onPress={() => {}} variant="primary" />
            <Button title="Secondary Button" onPress={() => {}} variant="secondary" />
            <Button title="Destructive Button" onPress={() => {}} variant="destructive" />
            <Button title="Loading Button" onPress={() => {}} loading />
          </View>
        </Card>

        {/* Input Section */}
        <Card style={{ marginBottom: 16 }}>
          <Text className="text-lg font-semibold text-label mb-4">
            Inputs
          </Text>
          <View className="gap-4">
            <Input
              label="Email"
              placeholder="Enter your email"
              keyboardType="email-address"
            />
            <Input
              label="Password"
              placeholder="Enter your password"
              secureTextEntry
            />
            <Input
              label="Amount"
              placeholder="$0.00"
              keyboardType="decimal-pad"
              error="Please enter a valid amount"
            />
          </View>
        </Card>

        {/* Colors Section */}
        <Card>
          <Text className="text-lg font-semibold text-label mb-4">
            iOS System Colors
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {['systemBlue', 'systemGreen', 'systemOrange', 'systemRed', 'systemPurple', 'systemPink'].map((color) => (
              <View
                key={color}
                className={`bg-${color} w-16 h-16 rounded-xl items-center justify-center`}
              >
                <Text className="text-white text-xs font-medium">
                  {color.replace('system', '')}
                </Text>
              </View>
            ))}
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}
