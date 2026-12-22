import { router, type Href } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Icon, type IconName } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { colors, radius } from '@/theme';

export type TabName = 'home' | 'journal' | 'stories';

const TABS: { name: TabName; label: string; icon: IconName; href: Href }[] = [
  { name: 'home', label: 'Home', icon: 'home', href: '/home' as Href },
  { name: 'journal', label: 'My Journal', icon: 'book', href: '/journal' as Href },
  { name: 'stories', label: 'Stories', icon: 'bookmark', href: '/stories' as Href },
];

/**
 * Bottom bar from the Figma component "Tab × Me time". On Home the first slot is
 * the black "+ Write" pill; elsewhere it relaxes to Home and the active tab gets
 * a soft grey pill. Me time sits apart as its own door: it isn't a place you
 * browse, it's a room you go into.
 */
export const TabBar = memo(function TabBar({ active }: { active: TabName }) {
  const insets = useSafeAreaInsets();
  const go = (href: Href, name: TabName) => {
    if (name === active) return;
    haptics.select();
    router.navigate(href);
  };

  return (
    <View
      style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) }]}
      pointerEvents="box-none"
    >
      <View style={styles.row}>
        <View style={styles.pill} accessibilityRole="tablist">
          {TABS.map((t) => {
            if (t.name === 'home' && active === 'home') {
              return (
                <Pressable
                  key="write"
                  accessibilityRole="button"
                  accessibilityLabel="Write a note"
                  onPress={() => {
                    haptics.tap();
                    router.push('/compose/mood');
                  }}
                  style={({ pressed }) => [styles.write, pressed && styles.pressed]}
                >
                  <Icon name="plus" size={18} color="white" strokeWidth={2} />
                  <AppText variant="label" color="white">
                    Write
                  </AppText>
                </Pressable>
              );
            }
            const on = t.name === active;
            return (
              <Pressable
                key={t.name}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                accessibilityLabel={t.label}
                onPress={() => go(t.href, t.name)}
                style={({ pressed }) => [styles.tab, on && styles.tabOn, pressed && styles.pressed]}
              >
                <Icon name={t.icon} size={19} color={on ? 'ink' : 'inkQuiet'} />
                <AppText
                  variant="caption"
                  color={on ? 'ink' : 'inkQuiet'}
                  style={styles.label}
                  numberOfLines={1}
                >
                  {t.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Me time"
          onPress={() => {
            haptics.tap();
            router.push('/me-time');
          }}
          style={({ pressed }) => [styles.door, pressed && styles.pressed]}
        >
          <Icon name="arrowUpRight" size={20} />
          <AppText variant="caption" color="inkSoft" style={styles.label}>
            Me time
          </AppText>
        </Pressable>
      </View>
    </View>
  );
});

export const TAB_BAR_HEIGHT = 64;

const shadow = {
  shadowColor: '#000',
  shadowOpacity: 0.08,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 6 },
  elevation: 6,
};

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pill: {
    flex: 1,
    height: TAB_BAR_HEIGHT,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
    gap: 2,
    ...shadow,
  },
  write: {
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.black,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
  },
  tab: {
    flex: 1,
    height: 52,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabOn: { backgroundColor: colors.surfaceMuted },
  label: { fontSize: 10.5, lineHeight: 13 },
  door: {
    width: 76,
    height: TAB_BAR_HEIGHT,
    borderRadius: TAB_BAR_HEIGHT / 2,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    ...shadow,
  },
  pressed: { opacity: 0.75 },
});
