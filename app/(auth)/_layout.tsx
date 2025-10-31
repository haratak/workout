import { Redirect, Stack } from 'expo-router';
import { useAuthStore } from '../../lib/store/authStore';

export default function AuthLayout() {
  const { user, loading } = useAuthStore();

  if (loading) {
    return null; // Or a loading screen
  }

  if (user) {
    return <Redirect href="/(tabs)" />;
  }

  return (
    <Stack>
      <Stack.Screen name="signin" options={{ title: 'Sign In' }} />
      <Stack.Screen name="signup" options={{ title: 'Sign Up' }} />
    </Stack>
  );
}
