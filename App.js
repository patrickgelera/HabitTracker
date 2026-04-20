import 'react-native-get-random-values';
import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { HabitProvider, useHabits } from './src/context/HabitContext';
import { requestPermissions } from './src/utils/notifications';
import { storage } from './src/utils/storage';
import AppNavigator from './src/navigation/AppNavigator';
import OnboardingScreen from './src/screens/OnboardingScreen';
import { COLORS } from './src/constants/theme';

function Root() {
  const { loading } = useHabits();
  const [onboarded, setOnboarded] = useState(null);

  useEffect(() => {
    storage.getOnboarded().then(setOnboarded);
    requestPermissions();
  }, []);

  if (loading || onboarded === null) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!onboarded) {
    return <OnboardingScreen onComplete={() => setOnboarded(true)} />;
  }

  return <AppNavigator onLogout={() => setOnboarded(false)} />;
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <HabitProvider>
          <StatusBar style="dark" />
          <Root />
        </HabitProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
