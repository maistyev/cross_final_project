import React, { useEffect, useState, useMemo } from 'react';
import { View, ActivityIndicator, useColorScheme } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import { Provider as ReduxProvider } from 'react-redux';
import { RootNavigator } from '@/navigation';
import { lightTheme, darkTheme } from '@/constants/theme';
import { UserProvider, useUserSettings } from '@/contexts';
import { store } from '@/store';
import { fetchLearning } from '@/store/slices/learningSlice';
import { fetchGamification, updateStreak } from '@/store/slices/gamificationSlice';
import { fetchGoals } from '@/store/slices/financialGoalsSlice';
import { fetchTransactions } from '@/store/slices/transactionsSlice';

function AppInitializer({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        await Promise.all([
          store.dispatch(fetchLearning()).unwrap(),
          store.dispatch(fetchGamification()).unwrap(),
          store.dispatch(fetchGoals()).unwrap(),
          store.dispatch(fetchTransactions()).unwrap(),
        ]);
        
        await store.dispatch(updateStreak()).unwrap();
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        setIsReady(true);
      }
    };

    initializeApp();
  }, []);

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return <>{children}</>;
}

function ThemedApp() {
  const { settings } = useUserSettings();
  const systemColorScheme = useColorScheme();

  const theme = useMemo(() => {
    if (settings.theme === 'dark') return darkTheme;
    if (settings.theme === 'light') return lightTheme;
    return systemColorScheme === 'dark' ? darkTheme : lightTheme;
  }, [settings.theme, systemColorScheme]);

  return (
    <PaperProvider theme={theme}>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </PaperProvider>
  );
}

export default function App() {
  return (
    <ReduxProvider store={store}>
      <UserProvider>
        <AppInitializer>
          <ThemedApp />
        </AppInitializer>
      </UserProvider>
    </ReduxProvider>
  );
}
