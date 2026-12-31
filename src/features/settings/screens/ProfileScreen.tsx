import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useShallow } from 'zustand/react/shallow';

import { AppText, Button, Icon, IconButton, ListRow, Screen, Sheet } from '@/components/ui';
import { useJournalStore } from '@/features/journal/store';
import { useMeTimeStore } from '@/features/metime/store';
import { useOnboardingStore } from '@/features/onboarding/store';
import { useOwnedPaws } from '@/features/rewards/progress';
import { useStreak } from '@/features/streak/useStreak';
import { colors, PAGE_PADDING, radius } from '@/theme';

import { useIsPlus } from '../store';
import { signOutKeepData } from '../wipe';

/** Profile: who you are to Libo, a few honest numbers, Libo+ and the menu. */
export function ProfileScreen() {
  const name = useOnboardingStore((s) => s.name);
  const since = useOnboardingStore((s) => s.completedAt);
  const notes = useJournalStore(useShallow((s) => s.notes));
  const sessions = useMeTimeStore((s) => s.sessions);
  const paws = useOwnedPaws();
  const streak = useStreak();
  const plus = useIsPlus();
  const [logout, setLogout] = useState(false);
  const minutes = Math.round(sessions.reduce((t, s) => t + s.seconds, 0) / 60);
  const sinceText = since
    ? new Date(since).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
    : '';

  return (
    <Screen background="surfaceMuted">
      <View style={styles.top}>
        <IconButton name="close" label="Close" onPress={() => router.back()} />
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.duration(400)} style={styles.who}>
          <View style={styles.avatar}>
            <AppText variant="titleBold" color="white">
              {(name || 'L').slice(0, 1).toUpperCase()}
            </AppText>
          </View>
          <View style={styles.flex}>
            <AppText variant="heading">{name || 'You'}</AppText>
            {sinceText ? (
              <AppText variant="caption" color="inkQuiet">{`With Libo since ${sinceText}`}</AppText>
            ) : null}
          </View>
        </Animated.View>

        <View style={styles.stats}>
          <Stat value={notes.length} label="notes" />
          <Stat value={streak.current} label="day streak" />
          <Stat value={paws.length} label="paws" />
          <Stat value={minutes} label="quiet min" />
        </View>

        {plus ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/subscription')}
            style={styles.plusOn}
          >
            <Icon name="crown" size={20} />
            <View style={styles.flex}>
              <AppText variant="label">Libo+ is on</AppText>
              <AppText variant="caption" color="inkMuted">
                Manage your plan
              </AppText>
            </View>
            <Icon name="chevronRight" size={18} />
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/plus?from=profile')}
            style={styles.plus}
          >
            <View style={styles.flex}>
              <AppText variant="eyebrow" color="inkQuiet">
                LIBO+
              </AppText>
              <AppText variant="heading" color="white">
                Every story from your notes
              </AppText>
              <AppText variant="caption" color="line">
                All Me time sounds and lengths. 7 days free.
              </AppText>
            </View>
            <Icon name="chevronRight" size={18} color="white" />
          </Pressable>
        )}

        <View style={styles.menu}>
          <ListRow icon="user" label="Edit profile" onPress={() => router.push('/edit-profile')} />
          <ListRow icon="paw" label="My paws" onPress={() => router.push('/paws')} />
          <ListRow
            icon="clock"
            label="Me time history"
            onPress={() => router.push('/me-time/history')}
          />
          <ListRow
            icon="settings"
            label="Settings"
            onPress={() => router.push('/settings')}
            divider={false}
          />
        </View>
        <View style={styles.menu}>
          <ListRow
            icon="heart"
            label="Invite a friend"
            onPress={() =>
              Share.share({
                message:
                  'I’ve been writing with Libo, a private journal with a cat who guards your notes.',
              }).catch(() => {})
            }
          />
          <ListRow
            icon="help"
            label="Help & feedback"
            onPress={() =>
              Linking.openURL('mailto:hello@libo.app?subject=Libo%20feedback').catch(() => {})
            }
          />
          <ListRow
            icon="shield"
            label="Privacy"
            onPress={() => router.push('/privacy')}
            divider={false}
          />
        </View>
        <View style={styles.menu}>
          <ListRow icon="logout" label="Log out" onPress={() => setLogout(true)} divider={false} />
        </View>
        <AppText variant="caption" color="inkQuiet" align="center">
          Libo 1.0 · Your notes are encrypted on your phone
        </AppText>
      </ScrollView>

      <Sheet visible={logout} onClose={() => setLogout(false)}>
        <AppText variant="heading">Log out of Libo?</AppText>
        <AppText variant="bodySmall" color="inkMuted" style={styles.sheetText}>
          Your notes stay on this phone, and your encrypted backup stays safe. Sign in again to see
          your wall.
        </AppText>
        <Button
          label="Log out"
          onPress={() => {
            setLogout(false);
            signOutKeepData();
          }}
        />
        <Button label="Stay" variant="ghost" onPress={() => setLogout(false)} />
      </Sheet>
    </Screen>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.stat}>
      <AppText variant="heading">{String(value)}</AppText>
      <AppText variant="caption" color="inkQuiet" numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  top: { paddingHorizontal: PAGE_PADDING - 4, height: 56, justifyContent: 'center' },
  content: { paddingHorizontal: PAGE_PADDING, paddingBottom: 40, gap: 16 },
  who: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stats: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    paddingVertical: 14,
  },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  plus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.black,
  },
  plusOn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.cream,
  },
  menu: { backgroundColor: colors.white, borderRadius: radius.lg, paddingHorizontal: 16 },
  sheetText: { marginTop: 8, marginBottom: 20 },
});
