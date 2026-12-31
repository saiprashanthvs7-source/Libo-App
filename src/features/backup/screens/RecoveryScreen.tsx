import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Share,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppText, Button, Icon, Screen, Sheet } from '@/components/ui';
import { TopBar } from '@/features/onboarding/components/TopBar';
import { haptics } from '@/lib/haptics';
import { colors, fonts, PAGE_PADDING, radius } from '@/theme';

import { finishSignIn } from '../flow';
import { backupNow, getRecoveryCode, restoreLatest, startFresh, unlockWithCode } from '../service';

/**
 * The recovery code, the one key to her encrypted backup.
 * - `mode=show`: a new account. Show the code once, ask her to keep it, then go on.
 * - `mode=enter`: signing in on a new phone. Type the code, unlock, restore the wall.
 */
export function RecoveryScreen() {
  const { mode: initialMode, from } = useLocalSearchParams<{ mode?: string; from?: string }>();
  const [mode, setMode] = useState(initialMode === 'enter' ? 'enter' : 'show');
  const done = () => (from === 'settings' ? router.back() : finishSignIn());
  return mode === 'show' ? (
    <ShowCode onDone={done} />
  ) : (
    <EnterCode onDone={done} onFresh={() => setMode('show')} />
  );
}

function ShowCode({ onDone }: { onDone: () => void }) {
  const [code, setCode] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    getRecoveryCode().then(setCode);
  }, []);

  const share = () => {
    if (!code) return;
    Share.share({
      message: `My Libo recovery code (keep it private):\n${code}`,
    }).catch(() => {});
  };

  const saved = async () => {
    setSaving(true);
    await backupNow().catch(() => 'unavailable');
    setSaving(false);
    onDone();
  };

  return (
    <Screen>
      <View style={styles.body}>
        <Animated.View entering={FadeInDown.duration(500)} style={styles.head}>
          <View style={styles.lock}>
            <Icon name="lock" size={22} color="white" />
          </View>
          <AppText variant="titleBold" accessibilityRole="header">
            Your recovery code
          </AppText>
          <AppText variant="bodySmall" color="inkMuted">
            Your notes are locked on this phone before they’re backed up. This code is the only key.
            Keep it somewhere safe, like a password manager or a note only you can open.
          </AppText>
        </Animated.View>
        <Animated.View entering={FadeInDown.duration(500).delay(150)} style={styles.codeCard}>
          {code ? (
            <AppText style={styles.code} selectable accessibilityLabel={code.split('').join(' ')}>
              {code}
            </AppText>
          ) : (
            <ActivityIndicator color={colors.ink} />
          )}
        </Animated.View>
        <AppText variant="caption" color="inkQuiet">
          Libo can’t see this code or reset it. If you change phones, you’ll need it to bring your
          wall back. You can find it again in Settings while you’re signed in here.
        </AppText>
      </View>
      <View style={styles.footer}>
        <Button
          label="Save or share the code"
          variant="secondary"
          onPress={share}
          disabled={!code}
        />
        <Button
          label="I’ve saved it"
          onPress={saved}
          disabled={!code || saving}
          icon={saving ? <ActivityIndicator color={colors.white} /> : undefined}
        />
      </View>
    </Screen>
  );
}

function EnterCode({ onDone, onFresh }: { onDone: () => void; onFresh: () => void }) {
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [freshSheet, setFreshSheet] = useState(false);

  const unlock = async () => {
    setBusy(true);
    setError(null);
    try {
      const ok = await unlockWithCode(value);
      if (!ok) {
        haptics.warn();
        setError('That code doesn’t open this backup. Check it and try again.');
        return;
      }
      await restoreLatest();
      haptics.success();
      onDone();
    } catch {
      setError('Couldn’t reach your backup. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  const fresh = async () => {
    setFreshSheet(false);
    setBusy(true);
    try {
      await startFresh();
      onFresh();
    } catch {
      setError('Couldn’t reach your backup. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <TopBar onBack={() => router.back()} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.body}>
          <Animated.View entering={FadeInDown.duration(500)} style={styles.head}>
            <AppText variant="titleBold" accessibilityRole="header">
              Welcome back. Let’s unlock your wall.
            </AppText>
            <AppText variant="bodySmall" color="inkMuted">
              Type the recovery code you saved when you first signed up. It opens your encrypted
              backup on this phone.
            </AppText>
          </Animated.View>
          <TextInput
            value={value}
            onChangeText={(t) => {
              setValue(t);
              setError(null);
            }}
            onSubmitEditing={unlock}
            placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX"
            placeholderTextColor={colors.inkQuiet}
            autoCapitalize="characters"
            autoCorrect={false}
            autoComplete="off"
            spellCheck={false}
            returnKeyType="go"
            style={styles.input}
            accessibilityLabel="Recovery code"
          />
          {error ? (
            <AppText variant="caption" color="heart" accessibilityLiveRegion="assertive">
              {error}
            </AppText>
          ) : null}
        </View>
        <View style={styles.footer}>
          <Button
            label="Restore my wall"
            onPress={unlock}
            disabled={busy || value.trim().length < 25}
            icon={busy ? <ActivityIndicator color={colors.white} /> : undefined}
          />
          <Button label="I lost my code" variant="ghost" onPress={() => setFreshSheet(true)} />
        </View>
      </KeyboardAvoidingView>

      <Sheet visible={freshSheet} onClose={() => setFreshSheet(false)}>
        <AppText variant="heading">Start a fresh backup?</AppText>
        <AppText variant="bodySmall" color="inkMuted" style={styles.sheetSub}>
          Without the code, nobody can open your old backup, not even Libo. It will be deleted and a
          new one started from this phone, with a new code.
        </AppText>
        <Button label="Start fresh" onPress={fresh} />
        <Button label="Keep trying" variant="ghost" onPress={() => setFreshSheet(false)} />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { flex: 1, paddingHorizontal: PAGE_PADDING, paddingTop: 24, gap: 16 },
  head: { gap: 10 },
  lock: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  codeCard: {
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
    paddingVertical: 22,
    paddingHorizontal: 16,
    alignItems: 'center',
    minHeight: 76,
    justifyContent: 'center',
  },
  code: {
    fontFamily: fonts.bodySemi,
    fontSize: 19,
    letterSpacing: 1.5,
    color: colors.ink,
    textAlign: 'center',
  },
  input: {
    height: 60,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 16,
    fontFamily: fonts.bodySemi,
    fontSize: 16,
    letterSpacing: 1,
    color: colors.ink,
  },
  footer: { paddingHorizontal: PAGE_PADDING, paddingBottom: 8, gap: 10 },
  sheetSub: { marginTop: 6, marginBottom: 14 },
});
