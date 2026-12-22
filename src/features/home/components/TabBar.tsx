import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Icon } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { colors, radius } from '@/theme';

/**
 * Floating tab bar from the Home design. Phase 1 renders it so Home matches the
 * design; the tabs themselves are built in phase 2.
 */
export const TabBar = memo(function TabBar({ onWrite }: { onWrite: () => void }) {
  return (
    <View style={styles.row}>
      <View style={styles.pill}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Write a note"
          onPress={() => {
            haptics.tap();
            onWrite();
          }}
          style={styles.write}
        >
          <Icon name="plus" size={20} color="white" strokeWidth={2} />
          <AppText variant="label" color="white">
            Write
          </AppText>
        </Pressable>
        <Tab icon="book" label="My Journal" />
        <Tab icon="bookmark" label="Stories" />
      </View>
      <View style={styles.meTime}>
        <Icon name="arrowUpRight" size={20} />
        <AppText variant="caption" color="inkSoft">
          Me time
        </AppText>
      </View>
    </View>
  );
});

function Tab({ icon, label }: { icon: 'book' | 'bookmark'; label: string }) {
  return (
    <View style={styles.tab} accessibilityLabel={`${label}, coming soon`}>
      <Icon name={icon} size={20} color="inkQuiet" />
      <AppText variant="caption" color="inkQuiet" style={styles.tabLabel}>
        {label}
      </AppText>
    </View>
  );
}

const shadow = {
  shadowColor: '#000',
  shadowOpacity: 0.08,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 6 },
  elevation: 6,
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  pill: {
    flex: 1,
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
    ...shadow,
  },
  write: {
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.black,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
  },
  tab: { flex: 1, alignItems: 'center', gap: 2 },
  tabLabel: { fontSize: 10.5 },
  meTime: {
    width: 84,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    ...shadow,
  },
});
