import { Stack } from 'expo-router';
import { GameProvider } from '../src/stores/GameContext';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <GameProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </GameProvider>
  );
}
