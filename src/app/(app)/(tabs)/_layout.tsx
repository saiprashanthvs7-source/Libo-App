import { Tabs } from 'expo-router/js-tabs';

import { TabBar, type TabName } from '@/features/home/components/TabBar';
import { colors } from '@/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
      tabBar={({ state }) => (
        <TabBar active={(state.routes[state.index]?.name ?? 'home') as TabName} />
      )}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="journal" />
      <Tabs.Screen name="stories" />
    </Tabs>
  );
}
