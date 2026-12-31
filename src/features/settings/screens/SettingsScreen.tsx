import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, Share, StyleSheet, View } from 'react-native';

import { AppText, Button, Chip, Header, ListRow, Screen, Sheet } from '@/components/ui';
import { useAuthStore } from '@/features/auth/store';
import { continueAfterSignIn } from '@/features/backup/flow';
import { backupNow, backupReady, getRecoveryCode } from '@/features/backup/service';
import { useBackupStore } from '@/features/backup/store';
import { useKnockTime } from '@/features/home/hooks/useKnockTime';
import { useJournalStore } from '@/features/journal/store';
import { moodLabel } from '@/features/journal/model/mood';
import { useMeTimeAccess } from '@/features/metime/access';
import { ME_TIME_LENGTHS, soundLabel } from '@/features/metime/model/sounds';
import { useMeTimeStore } from '@/features/metime/store';
import { SoundSheet } from '@/features/metime/components/SoundSheet';
import { useOnboardingStore } from '@/features/onboarding/store';
import { clock, shortDate } from '@/lib/date';
import { isBackendConfigured } from '@/lib/supabase';
import { setHapticsEnabled } from '@/lib/haptics';
import { cancelKnock, requestPermission, scheduleKnock } from '@/lib/notifications';
import { colors, PAGE_PADDING, radius } from '@/theme';

import { useSettingsStore } from '../store';
import { wipeAllData } from '../wipe';

const KNOCK_TIMES = [
  [8, 0],
  [13, 30],
  [19, 0],
  [21, 0],
  [21, 30],
  [22, 30],
] as const;

export function SettingsScreen() {
  const s = useSettingsStore();
  const knock = useKnockTime();
  const name = useOnboardingStore((x) => x.name);
  const length = useMeTimeStore((x) => x.length);
  const sound = useMeTimeStore((x) => x.sound);
  const access = useMeTimeAccess();
  const [timeSheet, setTimeSheet] = useState(false);
  const [soundSheet, setSoundSheet] = useState(false);
  const [deleteSheet, setDeleteSheet] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const session = useAuthStore((x) => x.session);
  const backup = useBackupStore();
  const [ready, setReady] = useState(false);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const [code, setCode] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      backupReady().then(setReady);
    }, []),
  );

  const realAccount = isBackendConfigured && session != null && !session.local;
  const lastBackup = backup.lastBackupAt
    ? (() => {
        const d = new Date(backup.lastBackupAt);
        return `${shortDate(d)}, ${clock(d.getHours(), d.getMinutes())}`;
      })()
    : 'Not yet';

  const onBackup = async () => {
    if (!ready) {
      await continueAfterSignIn(true);
      return;
    }
    setBackupMsg(null);
    try {
      const r = await backupNow();
      setBackupMsg(r === 'done' ? 'Backed up. Only you can open it.' : null);
    } catch {
      setBackupMsg('Couldn’t back up right now. Check your connection.');
    }
  };

  const showCode = async () => setCode((await getRecoveryCode()) ?? '');

  const deleteAll = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      await wipeAllData();
      setDeleteSheet(false);
    } catch {
      setDeleteError(
        'Couldn’t reach the server to delete your account. Check your connection and try again.',
      );
    } finally {
      setDeleting(false);
    }
  };

  const setKnocks = async (on: boolean) => {
    if (on) {
      const ok = await requestPermission();
      s.setKnocksOn(ok);
      if (ok) await scheduleKnock(knock.hour, knock.minute, name);
    } else {
      s.setKnocksOn(false);
      await cancelKnock();
    }
  };

  const exportNotes = () => {
    const notes = useJournalStore.getState().notes;
    const text = notes
      .map((n) => {
        const d = new Date(n.createdAt);
        return `${shortDate(d)} ${clock(d.getHours(), d.getMinutes())}${n.mood ? ` · ${moodLabel(n.mood)}` : ''}\n${n.title ? `${n.title}\n` : ''}${n.body}`;
      })
      .join('\n\n———\n\n');
    Share.share({ message: text || 'No notes yet.' }).catch(() => {});
  };

  return (
    <Screen background="surfaceMuted">
      <Header onBack={() => router.back()} title="Settings" />
      <ScrollView contentContainerStyle={styles.content}>
        <Group title="REMINDERS">
          <ListRow
            icon="bell"
            label="Libo knocks"
            detail="One gentle reminder a day"
            value={knock.on}
            onToggle={setKnocks}
          />
          <ListRow
            icon="clock"
            label="Knock time"
            detail={knock.label}
            onPress={() => setTimeSheet(true)}
            divider={false}
          />
        </Group>

        <Group title="ME TIME">
          <ListRow
            icon="clock"
            label="Default length"
            detail={`${access.lengthOpen(length) ? length : 5} minutes`}
            right={
              <View style={styles.chips}>
                {ME_TIME_LENGTHS.map((m) => (
                  <Chip
                    key={m}
                    label={`${m}`}
                    selected={(access.lengthOpen(length) ? length : 5) === m}
                    onPress={() =>
                      access.lengthOpen(m)
                        ? useMeTimeStore.getState().setLength(m)
                        : router.push('/plus?from=settings')
                    }
                  />
                ))}
              </View>
            }
          />
          <ListRow
            icon="music"
            label="Sound"
            detail={soundLabel(sound)}
            onPress={() => setSoundSheet(true)}
            divider={false}
          />
        </Group>

        <Group title="PRIVACY">
          <ListRow
            icon="chat"
            label="Libo’s replies"
            detail="Libo writes back after each note. Turn off to just save."
            value={s.aiReplies}
            onToggle={s.setAiReplies}
          />
          {s.aiReplies ? (
            <ListRow
              icon="sparkle"
              label="Personal replies"
              detail={
                realAccount
                  ? 'Libo sends each note privately to its AI to write back and make you a story. Never stored.'
                  : 'Sign in to turn on'
              }
              value={realAccount ? s.smartReplies === true : false}
              onToggle={realAccount ? s.setSmartReplies : undefined}
            />
          ) : null}
          <ListRow
            icon="phone"
            label="Haptics"
            value={s.haptics}
            onToggle={(v) => {
              s.setHaptics(v);
              setHapticsEnabled(v);
            }}
          />
          <ListRow
            icon="shield"
            label="How Libo keeps your notes"
            onPress={() => router.push('/privacy')}
            divider={false}
          />
        </Group>

        <Group title="ACCOUNT AND BACKUP">
          <ListRow
            icon="user"
            label="Signed in"
            detail={
              realAccount
                ? (session?.email ?? (session?.provider === 'apple' ? 'Apple' : 'Google'))
                : 'On this phone only'
            }
          />
          {realAccount ? (
            <>
              <ListRow
                icon="lock"
                label={ready ? 'Encrypted backup' : 'Turn on encrypted backup'}
                detail={backup.busy ? 'Backing up…' : ready ? lastBackup : 'Off'}
                right={backup.busy ? <ActivityIndicator color={colors.ink} /> : undefined}
                onPress={onBackup}
              />
              {ready ? (
                <>
                  <ListRow
                    icon="clock"
                    label="Back up by itself"
                    value={backup.auto}
                    onToggle={backup.setAuto}
                  />
                  <ListRow
                    icon="shield"
                    label="Recovery code"
                    detail="Show"
                    onPress={showCode}
                    divider={false}
                  />
                </>
              ) : null}
            </>
          ) : (
            <ListRow
              icon="lock"
              label="Encrypted backup"
              detail={isBackendConfigured ? 'Sign in to turn on' : 'Coming soon'}
              divider={false}
            />
          )}
        </Group>
        {backupMsg ? (
          <AppText variant="caption" color="inkQuiet" style={styles.note}>
            {backupMsg}
          </AppText>
        ) : null}

        <Group title="YOUR DATA">
          <ListRow
            icon="share"
            label="Export my notes"
            detail="As plain text"
            onPress={exportNotes}
          />
          <ListRow
            icon="crown"
            label="Subscription"
            detail={s.plus ? 'Libo+' : 'Free'}
            onPress={() => router.push(s.plus ? '/subscription' : '/plus?from=settings')}
          />
          <ListRow
            icon="trash"
            label="Delete account and all data"
            destructive
            onPress={() => setDeleteSheet(true)}
            divider={false}
          />
        </Group>
      </ScrollView>

      <Sheet visible={timeSheet} onClose={() => setTimeSheet(false)}>
        <AppText variant="heading">When should Libo knock?</AppText>
        <AppText variant="caption" color="inkQuiet" style={styles.sheetSub}>
          Once a day. It opens whatever’s next: a note, a story or Me time.
        </AppText>
        <View style={styles.times}>
          {KNOCK_TIMES.map(([h, m]) => (
            <Chip
              key={`${h}:${m}`}
              label={clock(h, m)}
              selected={knock.hour === h && knock.minute === m}
              onPress={async () => {
                s.setKnock(h, m);
                if (knock.on) await scheduleKnock(h, m, name);
                setTimeSheet(false);
              }}
            />
          ))}
        </View>
      </Sheet>

      <SoundSheet
        visible={soundSheet}
        value={sound}
        onClose={() => setSoundSheet(false)}
        onChange={(id) => {
          useMeTimeStore.getState().setSound(id);
          setSoundSheet(false);
        }}
      />

      <Sheet visible={code != null} onClose={() => setCode(null)}>
        <AppText variant="heading">Your recovery code</AppText>
        <AppText variant="caption" color="inkQuiet" style={styles.sheetSub}>
          The only key to your encrypted backup. You’ll need it to bring your wall to a new phone.
          Keep it private.
        </AppText>
        <View style={styles.codeCard}>
          <AppText variant="heading" selectable align="center">
            {code || 'Not on this phone'}
          </AppText>
        </View>
        <Button
          label="Save or share it"
          variant="secondary"
          disabled={!code}
          onPress={() =>
            Share.share({ message: `My Libo recovery code (keep it private):\n${code}` }).catch(
              () => {},
            )
          }
        />
        <Button label="Done" variant="ghost" onPress={() => setCode(null)} />
      </Sheet>

      <Sheet visible={deleteSheet} onClose={() => setDeleteSheet(false)}>
        <AppText variant="heading">Delete everything?</AppText>
        <AppText variant="bodySmall" color="inkMuted" style={styles.sheetSub}>
          Your account, your encrypted backup and everything on this phone (notes, Libo’s replies,
          paws, streaks and Me time history) will be erased. This can’t be undone.
        </AppText>
        {deleteError ? (
          <AppText variant="caption" color="heart" style={styles.sheetSub}>
            {deleteError}
          </AppText>
        ) : null}
        <Button
          label="Delete everything"
          onPress={deleteAll}
          disabled={deleting}
          icon={deleting ? <ActivityIndicator color={colors.white} /> : undefined}
        />
        <Button label="Keep my wall" variant="ghost" onPress={() => setDeleteSheet(false)} />
      </Sheet>
    </Screen>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.group}>
      <AppText variant="eyebrow" color="inkQuiet" style={styles.groupTitle}>
        {title}
      </AppText>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: PAGE_PADDING, paddingBottom: 48, gap: 20 },
  group: { gap: 8 },
  groupTitle: { paddingHorizontal: 4 },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, paddingHorizontal: 16 },
  chips: { flexDirection: 'row', gap: 6 },
  sheetSub: { marginTop: 6, marginBottom: 18 },
  note: { paddingHorizontal: PAGE_PADDING + 4, marginTop: -8, marginBottom: 12 },
  codeCard: {
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    paddingVertical: 18,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  times: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
