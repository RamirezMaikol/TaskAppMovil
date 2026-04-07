import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RealmProvider } from './src/data/RealmProvider';
import { HomeScreen } from './src/presentation/screens/HomeScreen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <RealmProvider>
        <NavigationContainer>
          <Stack.Navigator>
            <Stack.Screen 
              name="Home" 
              component={HomeScreen} 
              options={{ title: 'Kanban Offline' }} 
            />
          </Stack.Navigator>
        </NavigationContainer>
        <StatusBar style="auto" />
      </RealmProvider>
    </SafeAreaProvider>
  );
}
