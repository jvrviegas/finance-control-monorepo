import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text } from 'react-native';

// Temporary placeholder screens - will be replaced with real screens
const DashboardScreen = () => (
  <View className="flex-1 bg-systemGroupedBackground items-center justify-center">
    <Text className="text-2xl font-bold text-label">Dashboard</Text>
    <Text className="text-base text-secondaryLabel mt-2">Coming soon...</Text>
  </View>
);

const AccountsScreen = () => (
  <View className="flex-1 bg-systemGroupedBackground items-center justify-center">
    <Text className="text-2xl font-bold text-label">Accounts</Text>
    <Text className="text-base text-secondaryLabel mt-2">Coming soon...</Text>
  </View>
);

const BudgetsScreen = () => (
  <View className="flex-1 bg-systemGroupedBackground items-center justify-center">
    <Text className="text-2xl font-bold text-label">Budgets</Text>
    <Text className="text-base text-secondaryLabel mt-2">Coming soon...</Text>
  </View>
);

const TransactionsScreen = () => (
  <View className="flex-1 bg-systemGroupedBackground items-center justify-center">
    <Text className="text-2xl font-bold text-label">Transactions</Text>
    <Text className="text-base text-secondaryLabel mt-2">Coming soon...</Text>
  </View>
);

const SettingsScreen = () => (
  <View className="flex-1 bg-systemGroupedBackground items-center justify-center">
    <Text className="text-2xl font-bold text-label">Settings</Text>
    <Text className="text-base text-secondaryLabel mt-2">Coming soon...</Text>
  </View>
);

const Tab = createBottomTabNavigator();

export const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#007AFF', // systemBlue
        tabBarInactiveTintColor: '#8E8E93', // systemGray
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E5E5EA',
          borderTopWidth: 0.5,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        headerStyle: {
          backgroundColor: '#FFFFFF',
          borderBottomColor: '#E5E5EA',
          borderBottomWidth: 0.5,
        },
        headerTitleStyle: {
          fontSize: 17,
          fontWeight: '600',
        },
        headerTintColor: '#007AFF',
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            <View style={{ width: size, height: size }}>
              <Text style={{ color, fontSize: size }}>📊</Text>
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Accounts"
        component={AccountsScreen}
        options={{
          tabBarLabel: 'Accounts',
          tabBarIcon: ({ color, size }) => (
            <View style={{ width: size, height: size }}>
              <Text style={{ color, fontSize: size }}>💳</Text>
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Budgets"
        component={BudgetsScreen}
        options={{
          tabBarLabel: 'Budgets',
          tabBarIcon: ({ color, size }) => (
            <View style={{ width: size, height: size }}>
              <Text style={{ color, fontSize: size }}>💰</Text>
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Transactions"
        component={TransactionsScreen}
        options={{
          tabBarLabel: 'Transactions',
          tabBarIcon: ({ color, size }) => (
            <View style={{ width: size, height: size }}>
              <Text style={{ color, fontSize: size }}>📝</Text>
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Settings',
          tabBarIcon: ({ color, size }) => (
            <View style={{ width: size, height: size }}>
              <Text style={{ color, fontSize: size }}>⚙️</Text>
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
};
