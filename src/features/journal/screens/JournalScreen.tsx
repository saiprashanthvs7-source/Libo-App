import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type ListRenderItem,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';

import { AppText, Chip, Icon, IconButton, Screen, Toast } from '@/components/ui';
import { TAB_BAR_HEIGHT } from '@/features/home/components/TabBar';
import { useOnboardingStore } from '@/features/onboarding/store';
import { PAW_BY_ID, type PawDef, type PawId } from '@/features/rewards/model/paws';
import { useRewardsStore } from '@/features/rewards/store';
import { currentWeek, localDay } from '@/lib/date';
import { haptics } from '@/lib/haptics';
import { colors, fonts, PAGE_PADDING, radius } from '@/theme';

import { NoteCard } from '../components/NoteCard';
import { MOODS, type Mood } from '../model/mood';
import { useJournalStore, type Note } from '../store';
import { useUndoStore } from '../undo';

type Filter = 'all' | Mood;

/**
 * My Journal: week strip, mood filters, a quick-write field and the list of
 * notes. A paw peeks from the right on notes that earned one.
 */
export function JournalScreen() {
  const insets = useSafeAreaInsets();
  const name = useOnboardingStore((s) => s.name);
  const { notes, setDraftMood, saveDraft } = useJournalStore(
    useShallow((s) => ({ notes: s.notes, setDraftMood: s.setDraftMood, saveDraft: s.saveDraft })),
  );
  const collected = useRewardsStore((s) => s.collected);
  const undo = useUndoStore();
  const [filter, setFilter] = useState<Filter>('all');
  const [day, setDay] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [quick, setQuick] = useState('');

  const week = useMemo(() => currentWeek(), []);
  const today = localDay();
  const litDays = useMemo(() => new Set(notes.map((n) => n.localDay)), [notes]);

  // Attach each collected paw to the note written just before it was earned.
  const pawFor = useMemo(() => {
    const map = new Map<string, PawDef>();
    const sorted = [...notes].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    for (const [id, at] of Object.entries(collected) as [PawId, string][]) {
      const note = [...sorted].reverse().find((n) => n.createdAt <= at);
      if (note && !map.has(note.id)) map.set(note.id, PAW_BY_ID[id]);
    }
    return map;
  }, [notes, collected]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes.filter(
      (n) =>
        (filter === 'all' || n.mood === filter) &&
        (!day || n.localDay === day) &&
        (!q || `${n.title} ${n.body}`.toLowerCase().includes(q)),
    );
  }, [notes, filter, day, query]);

  const moodsUsed = useMemo(() => MOODS.filter((m) => notes.some((n) => n.mood === m.id)), [notes]);

  const startQuick = () => {
    setDraftMood(null);
    if (quick.trim()) saveDraft({ mood: null, title: '', body: quick.trim() });
    setQuick('');
    router.push(quick.trim() ? '/compose/write' : '/compose/mood');
  };

  const renderItem: ListRenderItem<Note> = ({ item }) => (
    <NoteCard note={item} paw={pawFor.get(item.id)} />
  );

  const header = (
    <View style={styles.headerBlock}>
      <View style={styles.titleRow}>
        <AppText variant="titleBold" accessibilityRole="header" style={styles.flex}>
          {name ? `${name}’s Journal` : 'My Journal'}
        </AppText>
        <IconButton
          name={searching ? 'close' : 'search'}
          label={searching ? 'Close search' : 'Search notes'}
          onPress={() => {
            setSearching((v) => !v);
            setQuery('');
          }}
        />
      </View>

      {searching ? (
        <View style={styles.search}>
          <Icon name="search" size={18} color="inkQuiet" />
          <TextInput
            autoFocus
            value={query}
            onChangeText={setQuery}
            placeholder="Search your notes"
            placeholderTextColor={colors.inkQuiet}
            style={styles.input}
            accessibilityLabel="Search your notes"
          />
        </View>
      ) : (
        <View style={styles.week}>
          {week.map((d) => {
            const on = day === d.key;
            const isToday = d.key === today;
            const future = d.key > today;
            return (
              <Pressable
                key={d.key}
                disabled={future}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${d.label} ${d.date.getDate()}${litDays.has(d.key) ? ', has notes' : ''}`}
                onPress={() => {
                  haptics.select();
                  setDay(on ? null : d.key);
                }}
                style={[styles.day, (on || (isToday && !day)) && styles.dayOn]}
              >
                <AppText
                  variant="caption"
                  color={on || (isToday && !day) ? 'line' : 'inkQuiet'}
                  style={styles.dayLabel}
                >
                  {d.label.slice(0, 1)}
                </AppText>
                <AppText
                  variant="label"
                  color={on || (isToday && !day) ? 'white' : future ? 'line' : 'ink'}
                >
                  {String(d.date.getDate())}
                </AppText>
                <View
                  style={[
                    styles.dayDot,
                    litDays.has(d.key) && styles.dayDotOn,
                    litDays.has(d.key) && (on || (isToday && !day)) && styles.dayDotLight,
                  ]}
                />
              </Pressable>
            );
          })}
        </View>
      )}

      {notes.length > 0 && (
        <View style={styles.filters}>
          <Chip label="All" selected={filter === 'all'} onPress={() => setFilter('all')} />
          {moodsUsed.map((m) => (
            <Chip
              key={m.id}
              label={m.label}
              selected={filter === m.id}
              onPress={() => setFilter(m.id)}
            />
          ))}
        </View>
      )}

      <View style={styles.quick}>
        <TextInput
          value={quick}
          onChangeText={setQuick}
          onSubmitEditing={startQuick}
          placeholder="Write up what you feel now"
          placeholderTextColor={colors.inkQuiet}
          style={styles.input}
          returnKeyType="go"
          accessibilityLabel="Start a note"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Write a note"
          onPress={startQuick}
          style={styles.plus}
        >
          <Icon name="plus" size={20} color="white" strokeWidth={2} />
        </Pressable>
      </View>
    </View>
  );

  return (
    <Screen background="surfaceMuted" edges={['top']}>
      <FlatList
        data={shown}
        keyExtractor={(n) => n.id}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ItemSeparatorComponent={Gap}
        ListEmptyComponent={<Empty filtered={notes.length > 0} />}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 40 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
      />
      {undo.last && (
        <Toast
          message="Note let go"
          actionLabel="Undo"
          onAction={() => {
            if (undo.last) useJournalStore.getState().undoLetGo(undo.last);
            undo.set(null);
          }}
          onHide={() => undo.set(null)}
          bottom={TAB_BAR_HEIGHT + insets.bottom + 24}
        />
      )}
    </Screen>
  );
}

function Gap() {
  return <View style={styles.gap} />;
}

function Empty({ filtered }: { filtered: boolean }) {
  if (filtered) {
    return (
      <AppText variant="bodySmall" color="inkQuiet" align="center" style={styles.emptyFiltered}>
        No notes here yet.
      </AppText>
    );
  }
  return (
    <View style={styles.empty}>
      <View style={styles.ghost}>
        <View style={styles.ghostTape} />
        <AppText variant="cardTitle">Your first page is blank.</AppText>
        <AppText variant="bodySmall" color="inkMuted">
          Every note you write lands here, with Libo’s reply and the story it picked for you. Only
          you can read them.
        </AppText>
      </View>
      <View style={styles.ghostPaw}>
        <AppText variant="caption" color="inkQuiet" align="center">
          Your first note earns the Yo! paw
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { paddingHorizontal: PAGE_PADDING },
  headerBlock: { paddingTop: 12, paddingBottom: 20, gap: 16 },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  week: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: 8,
  },
  day: { width: 40, paddingVertical: 8, borderRadius: radius.md, alignItems: 'center', gap: 2 },
  dayOn: { backgroundColor: colors.black },
  dayLabel: { fontSize: 11 },
  dayDot: { width: 5, height: 5, borderRadius: 3, marginTop: 2 },
  dayDotOn: { backgroundColor: colors.ink },
  dayDotLight: { backgroundColor: colors.white },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quick: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    paddingLeft: 16,
    paddingRight: 6,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    paddingHorizontal: 14,
  },
  input: { flex: 1, outlineWidth: 0, fontFamily: fonts.body, fontSize: 15, color: colors.ink },
  plus: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gap: { height: 14 },
  empty: { gap: 12 },
  ghost: {
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.line,
    padding: 20,
    gap: 8,
  },
  ghostTape: {
    position: 'absolute',
    top: -6,
    left: 24,
    width: 36,
    height: 10,
    borderRadius: 2,
    backgroundColor: colors.lineSoft,
  },
  ghostPaw: { paddingVertical: 4 },
  emptyFiltered: { marginTop: 24 },
});
