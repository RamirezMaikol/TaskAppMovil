import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RealmProvider } from './src/data/RealmProvider';
import { HomeScreen } from './src/presentation/screens/HomeScreen';
import { SplashScreen } from './src/presentation/screens/SplashScreen';
import { LoginScreen } from './src/presentation/screens/LoginScreen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AvatarView } from './src/presentation/components/AvatarView';

type AppState = 'splash' | 'login' | 'home';

const Stack = createNativeStackNavigator();

export default function App() {
  const [screen, setScreen] = useState<AppState>('splash');

  if (screen === 'splash') {
    return <SplashScreen onFinish={() => setScreen('login')} />;
  }

  if (screen === 'login') {
    return <LoginScreen onLogin={() => setScreen('home')} />;
  }

  return (
    <SafeAreaProvider>
      <RealmProvider>
        <NavigationContainer>
          <Stack.Navigator>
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