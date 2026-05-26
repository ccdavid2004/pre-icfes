import { Slot } from 'expo-router';
import { useEffect } from 'react';
import { useAuthStore } from '../store/auth.store';
import { View, ActivityIndicator } from 'react-native';
import { Colors } from '../constants/theme';
import { FloatingPet } from '../components/pet/FloatingPet';

export default function RootLayout() {
  const { initialize, isLoading } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: Colors.background,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <>
      <Slot />
      <FloatingPet />
    </>
  );
}