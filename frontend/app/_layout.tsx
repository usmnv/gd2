import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { useStore } from '../store/useStore';

export default function RootLayout() {
  const loadFromStorage = useStore((state) => state.loadFromStorage);

  useEffect(() => {
    loadFromStorage();
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="service-detail" options={{ presentation: 'modal' }} />
    </Stack>
  );
}