import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { AppText, Button, Icon, Screen } from '@/components/ui';
import { OptionCard } from '@/features/onboarding/components/OptionCard';
import { useOnboardingStore } from '@/features/onboarding/store';
import { useSettingsStore } from '@/features/settings/store';
import { clock } from '@/lib/date';
import { haptics } from '@/lib/haptics';
import { requestPermission, scheduleKnock } from '@/lib/notifications';
import { colors, PAGE_PADDING, radius } from '@/theme';

import { useMeTimeStore } from '../store';

const SLOTS = [
  { id: 'morning', label: 'Morning', hint: '7–10 AM', hour: 8, minute: 0, icon: 'sun' as const },
  {
    id: 'afternoon',
    label: 'Afternoon',
    hint: '12–3 PM',
    hour: 13,
    minute: 30,
    icon: 'sunHalf' as const,
  },
  { id: 'evening', label: 'Evening', hint: '6–8 PM', hour: 19, minute: 0, icon: 'clock' as const },
  { id: 'bed', label: 'Before bed', hint: '9–11 PM', hour: 21, minute: 30, icon: 'moon' as const },
];

/**
 * Shown once, right after the first Me time, when the value has just been felt:
 * one tap on a time of day, then the permission framed around that choice.
 */
export function ReminderAskScreen() {
  const name = useOnboardingStore((s) => s.name);
  const [slot, setSlot] = useState<(typeof SLOTS)[number] | null>(null);
  const [step, setStep] = useState<'pick' | 'preview'>('pick');

  const finish = () => {
    useMeTimeStore.getState().setReminderAsked();
    router.dismissTo('/home');
  };

  const allow = async () => {
    if (!slot) return;
    const ok = await requestPermission();
    const settings = useSettingsStore.getState();
    settings.setKnock(slot.hour, slot.minute);
    settings.setKnocksOn(ok);
    if (ok) {
      await scheduleKnock(slot.hour, slot.minute, name);
      haptics.success();
    }
    finish();
  };

  if (step === 'preview' && slot) {
    return (
      <Screen background="surfaceMuted">
        <View style={styles.center}>
          <Animated.View entering={FadeIn.duration(500)} style={styles.headCenter}>
            <AppText variant="eyebrow" color="inkQuiet" align="center">
              {`${slot.label.toUpperCase()} · ${clock(slot.hour, slot.minute)}`}
            </AppText>
            <AppText variant="titleBold" align="center">
              Libo will knock once, softly.
            </AppText>
          </Animated.View>
          <Animated.View entering={FadeInDown.duration(500).delay(200)} style={styles.preview}>
            <View style={styles.previewIcon}>
              <Icon name="paw" size={18} color="white" />
            </View>
            <View style={styles.flex}>
              <View style={styles.previewTop}>
                <AppText variant="label">Libo</AppText>
                <AppText variant="caption" color="inkQuiet">
                  now
                </AppText>
              </View>
              <AppText variant="bodySmall" color="inkSoft">
                Your room is ready. Five minutes, just for you?
              </AppText>
            </View>
          </Animated.View>
          <AppText variant="caption" color="inkQuiet" align="center">
            One a day. Never more. Change or stop it anytime.
          </AppText>
        </View>
        <View style={styles.footerFixed}>
          <Button label="Yes, remind me" onPress={allow} />
          <Button label="Not now" variant="ghost" onPress={finish} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.head}>
        <AppText variant="title" accessibilityRole="header">
          When could you use five minutes?
        </AppText>
        <AppText variant="bodySmall" color="inkMuted">
          Libo will save your spot, once a day.
        </AppText>
      </View>
      <View style={styles.list}>
        {SLOTS.map((s) => (
          <OptionCard
            key={s.id}
            label={s.label}
            hint={s.hint}
            icon={s.icon}
            selected={slot?.id === s.id}
            onPress={() => setSlot(s)}
          />
        ))}
      </View>
      <View style={styles.footer}>
        <Button label="Next" disabled={!slot} onPress={() => setStep('preview')} />
        <Button label="Skip" variant="ghost" onPress={finish} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  head: { paddingHorizontal: PAGE_PADDING, paddingTop: 48, gap: 8 },
  list: { paddingHorizontal: PAGE_PADDING, marginTop: 28, gap: 10 },
  center: { flex: 1, justifyContent: 'center', paddingHorizontal: PAGE_PADDING, gap: 24 },
  headCenter: { gap: 8 },
  preview: {
    flexDirection: 'row',
    gap: 12,
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  previewIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewTop: { flexDirection: 'row', justifyContent: 'space-between' },
  footerFixed: { paddingHorizontal: PAGE_PADDING, paddingBottom: 12, gap: 4 },
  footer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: PAGE_PADDING,
    paddingBottom: 12,
    gap: 4,
  },
});
