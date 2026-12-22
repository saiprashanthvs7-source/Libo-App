import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';

import { AppText, Button, Header, Icon, ProgressBar, Screen, Sheet } from '@/components/ui';
import { useMeTimeStore } from '@/features/metime/store';
import { useStoriesStore } from '@/features/stories/store';
import { addDays, shortDate } from '@/lib/date';
import { colors, PAGE_PADDING, radius } from '@/theme';

import { FREE_FOREVER } from './PlusScreen';
import { useSettingsStore } from '../store';

/** Manage Libo+: plan card first ("what am I paying?"), then what it gave her, then a calm cancel. */
export function SubscriptionScreen() {
  const plus = useSettingsStore((s) => s.plus);
  const setPlus = useSettingsStore((s) => s.setPlus);
  const stories = useStoriesStore((s) => Object.keys(s.finished).length);
  const minutes = useMeTimeStore((s) =>
    Math.round(s.sessions.reduce((t, x) => t + x.seconds, 0) / 60),
  );
  const [cancelSheet, setCancelSheet] = useState(false);

  if (!plus) {
    return (
      <Screen>
        <Header onBack={() => router.back()} title="Subscription" />
        <View style={styles.content}>
          <AppText variant="heading">You’re on the free plan.</AppText>
          <Button label="See Libo+" onPress={() => router.replace('/plus?from=subscription')} />
        </View>
      </Screen>
    );
  }

  const since = new Date(plus.since);
  const renews = plus.plan === 'yearly' ? addDays(since, 365) : addDays(since, 30);
  const trialEnds = plus.trialEnds ? new Date(plus.trialEnds) : null;
  const daysLeft = trialEnds ? daysUntil(trialEnds) : 0;
  const inTrial = daysLeft > 0;
  const store = Platform.OS === 'ios' ? 'the App Store' : 'Google Play';

  return (
    <Screen background="surfaceMuted">
      <Header onBack={() => router.back()} title="Subscription" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.planCard}>
          <AppText variant="eyebrow" color="inkQuiet">
            {plus.cancelled
              ? `LIBO+ · ENDS ${shortDate(renews).toUpperCase()}`
              : inTrial
                ? 'LIBO+ · FREE TRIAL'
                : 'LIBO+ · ACTIVE'}
          </AppText>
          <AppText variant="titleBold" color="white">
            {plus.cancelled
              ? 'Cancelled'
              : inTrial
                ? `${daysLeft} days left`
                : plus.plan === 'yearly'
                  ? 'Yearly plan'
                  : 'Monthly plan'}
          </AppText>
          {inTrial && !plus.cancelled ? (
            <>
              <ProgressBar value={(7 - daysLeft) / 7} track="blackLine" fill="cream" />
              <AppText
                variant="caption"
                color="line"
              >{`Then ₹1,499 a year from ${trialEnds ? shortDate(trialEnds) : ''}. ₹0 charged so far.`}</AppText>
            </>
          ) : (
            <AppText variant="caption" color="line">
              {plus.cancelled
                ? 'No more charges. Your notes stay yours either way.'
                : `${plus.plan === 'yearly' ? '₹1,499 a year' : '₹249 a month'} · renews ${shortDate(renews)}`}
            </AppText>
          )}
          <AppText variant="caption" color="inkQuiet">{`Billed through ${store}`}</AppText>
        </View>

        <View style={styles.card}>
          <AppText variant="eyebrow" color="inkQuiet">
            WHAT LIBO+ GAVE YOU SO FAR
          </AppText>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <AppText variant="heading">{String(stories)}</AppText>
              <AppText variant="caption" color="inkQuiet">
                stories read
              </AppText>
            </View>
            <View style={styles.stat}>
              <AppText variant="heading">{String(minutes)}</AppText>
              <AppText variant="caption" color="inkQuiet">
                quiet minutes
              </AppText>
            </View>
          </View>
        </View>

        {!plus.cancelled ? (
          <Button label="Cancel Libo+" variant="secondary" onPress={() => setCancelSheet(true)} />
        ) : (
          <Button
            label="Turn Libo+ back on"
            onPress={() => setPlus({ ...plus, cancelled: false })}
          />
        )}
      </ScrollView>

      <Sheet visible={cancelSheet} onClose={() => setCancelSheet(false)}>
        <AppText variant="heading">Before you cancel</AppText>
        <AppText variant="bodySmall" color="inkMuted" style={styles.sheetText}>
          {`You’ll keep Libo+ until ${shortDate(renews)}. These stay yours, always:`}
        </AppText>
        <View style={styles.list}>
          {FREE_FOREVER.map((f) => (
            <View key={f} style={styles.row}>
              <Icon name="check" size={16} color="success" strokeWidth={2.2} />
              <AppText variant="bodySmall">{f}</AppText>
            </View>
          ))}
        </View>
        <Button label="Keep Libo+" onPress={() => setCancelSheet(false)} />
        <Button
          label="Cancel anyway"
          variant="ghost"
          onPress={() => {
            setPlus({ ...plus, cancelled: true });
            setCancelSheet(false);
          }}
        />
      </Sheet>
    </Screen>
  );
}

function daysUntil(d: Date) {
  return Math.max(0, Math.ceil((d.getTime() - Date.now()) / 86_400_000));
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: PAGE_PADDING, paddingBottom: 40, gap: 16 },
  planCard: { borderRadius: radius.lg, backgroundColor: colors.black, padding: 18, gap: 8 },
  card: { borderRadius: radius.lg, backgroundColor: colors.white, padding: 16, gap: 12 },
  statsRow: { flexDirection: 'row' },
  stat: { flex: 1, gap: 2 },
  sheetText: { marginTop: 8, marginBottom: 12 },
  list: { gap: 8, marginBottom: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
