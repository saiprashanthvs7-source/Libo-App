import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Share, StyleSheet, View } from 'react-native';

import { AppText, Button, Chip, Header, ListRow, Screen, Sheet } from '@/components/ui';
import { useKnockTime } from '@/features/home/hooks/useKnockTime';
import { useJournalStore } from '@/features/journal/store';
import { moodLabel } from '@/features/journal/model/mood';
import { useMeTimeAccess } from '@/features/metime/access';
import { ME_TIME_LENGTHS, soundLabel } from '@/features/metime/model/sounds';
import { useMeTimeStore } from '@/features/metime/store';
import { SoundSheet } from '@/features/metime/components/SoundSheet';
import { useOnboardingStore } from '@/features/onboarding/store';
import { clock, shortDate } from '@/lib/date';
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
            onPress={() => setTimeSheet(false)}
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

      <Sheet visible={deleteSheet} onClose={() => setDeleteSheet(false)}>
        <AppText variant="heading">Delete everything?</AppText>
        <AppText variant="bodySmall" color="inkMuted" style={styles.sheetSub}>
          All notes, Libo’s replies, paws, streaks and Me time history will be erased from this
          phone. This can’t be undone.
        </AppText>
        <Button
          label="Delete everything"
          onPress={() => {
            setDeleteSheet(false);
            wipeAllData();
          }}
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
  times: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
