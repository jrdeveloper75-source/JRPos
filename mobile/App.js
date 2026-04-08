import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { Text } from 'react-native';

import MesasScreen from './src/screens/mesero/MesasScreen';
import OrdenScreen from './src/screens/mesero/OrdenScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Stack del mesero (Mesas → Orden)
function MeseroStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#f97316' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' }
      }}
    >
      <Stack.Screen
        name="Mesas"
        component={MesasScreen}
        options={{ title: '🍽️ Mesas' }}
      />
      <Stack.Screen
        name="Orden"
        component={OrdenScreen}
        options={({ route }) => ({
          title: `Mesa ${route.params?.mesa?.numero}`
        })}
      />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#f97316',
          tabBarInactiveTintColor: '#94a3b8',
          tabBarStyle: { paddingBottom: 4 }
        }}
      >
        <Tab.Screen
          name="Mesero"
          component={MeseroStack}
          options={{
            tabBarLabel: 'Mesas',
            tabBarIcon: ({ color }) => <Text style={{ fontSize: 20 }}>🪑</Text>
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}