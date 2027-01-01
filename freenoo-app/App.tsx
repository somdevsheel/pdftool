import { startConsent } from './src/ads';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';
import { Navigation } from './src/navigation';
import { ProcessingOverlay } from './src/components/common/ProcessingOverlay';
import { Toast } from './src/components/common/Toast';
import { useTheme } from './src/theme/useTheme';

export default function App() {
  React.useEffect(startConsent, []);
  const theme = useTheme();

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={[styles.root, { backgroundColor: theme.bg }]}>
        <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
        <Navigation />
        <ProcessingOverlay />
        <Toast />
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
