import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RealmProvider } from './src/data/RealmProvider';
import { HomeScreen } from './src/presentation/screens/HomeScreen';
import { SplashScreen } from './src/presentation/screens/SplashScreen';
import { LoginScreen } from './src/presentation/screens/LoginScreen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AvatarView } from './src/presentation/components/AvatarView';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <RealmProvider>
        <NavigationContainer>
          <Stack.Navigator initialRouteName="Splash">
            <Stack.Screen 
              name="Splash" 
              component={SplashScreen} 
              options={{ headerShown: false }} 
            />
            <Stack.Screen 
              name="Login" 
              component={LoginScreen} 
              options={{ headerShown: false }} 
            />
            <Stack.Screen 
              name="Home" 
              component={HomeScreen} 
              options={{ 
                title: 'Kanban Offline',
                headerRight: () => (
                  <AvatarView style={{ width: 36, height: 36, borderRadius: 18 }} name="Santiago Lopez" />
                ),
              }} 
            />
          </Stack.Navigator>
        </NavigationContainer>
        <StatusBar style="auto" />
      </RealmProvider>
    </SafeAreaProvider>
  );
}
