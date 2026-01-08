import { Tabs, useRouter } from 'expo-router';
import { View, Text, TouchableOpacity } from 'react-native';

export default function TabsLayout() {
  const router = useRouter();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#C6C6C8',
          borderTopWidth: 0.5,
          height: 84,
          paddingBottom: 24,
          paddingTop: 8,
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '500',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accounts',
          tabBarIcon: ({ color }) => (
            <View className="items-center justify-center">
              <Text style={{ color, fontSize: 24 }}>$</Text>
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="transactions"
        options={{
          title: 'History',
          tabBarIcon: ({ color }) => (
            <View className="items-center justify-center">
              <Text style={{ color, fontSize: 24 }}>📝</Text>
            </View>
          ),
        }}
      />
      
      <Tabs.Screen
        name="add"
        options={{
          title: '',
          tabBarIcon: () => null,
          tabBarButton: (props) => (
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                position: 'relative',
              }}
            >
              <TouchableOpacity
                {...(props as any)}
                onPress={() => router.push('/transactions/new')}
                style={{
                  position: 'absolute',
                  bottom: 20,
                  width: 60,
                  height: 60,
                  borderRadius: 30,
                  backgroundColor: '#007AFF',
                  justifyContent: 'center',
                  alignItems: 'center',
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 3 },
                  shadowOpacity: 0.27,
                  shadowRadius: 4.65,
                  elevation: 6,
                  borderWidth: 3,
                  borderColor: '#FFFFFF',
                }}
              >
                <Text style={{ color: 'white', fontSize: 32, fontWeight: '300' }}>+</Text>
              </TouchableOpacity>
            </View>
          ),
        }}
        listeners={() => ({
          tabPress: (e) => {
            e.preventDefault(); // Prevent navigation to the dummy screen
          },
        })}
      />

      <Tabs.Screen
        name="activity"
        options={{
          title: 'Activity',
          tabBarIcon: ({ color }) => (
            <View className="items-center justify-center">
              <Text style={{ color, fontSize: 24 }}>🔔</Text>
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => (
            <View className="items-center justify-center">
              <Text style={{ color, fontSize: 24 }}>⚙️</Text>
            </View>
          ),
        }}
      />
    </Tabs>
  );
}
