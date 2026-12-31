import { Stack } from 'expo-router';

import { colors } from '@/theme';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
      <Stack.Screen name="hello" options={{ animation: 'fade', gestureEnabled: false }} />
      <Stack.Screen name="building" options={{ animation: 'fade', gestureEnabled: false }} />
      <Stack.Screen name="libo-profile" options={{ animation: 'fade', gestureEnabled: false }} />
      <Stack.Screen name="reading" options={{ animation: 'fade', gestureEnabled: false }} />
      <Stack.Screen name="reply" options={{ animation: 'fade', gestureEnabled: false }} />
      <Stack.Screen name="day-one" options={{ animation: 'fade', gestureEnabled: false }} />
      <Stack.Screen name="offer" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="recovery" options={{ gestureEnabled: false }} />
      <Stack.Screen
        name="first-story/[id]"
        options={{ animation: 'fade', contentStyle: { backgroundColor: colors.black } }}
      />
    </Stack>
  );
}
