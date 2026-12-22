import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { AppText, Icon, IconButton, Screen } from '@/components/ui';
import { checkPaws } from '@/features/rewards/progress';
import { needsSupport } from '@/features/safety/detect';
import { noteStamp } from '@/lib/date';
import { haptics } from '@/lib/haptics';
import { colors, fonts, PAGE_PADDING, radius } from '@/theme';

import { MoodFace } from '../components/MoodFace';
import { useComposeFlow } from '../flow';
import { moodLabel } from '../model/mood';
import { useJournalStore } from '../store';

/**
 * The editor: mood chip, timestamp, optional title, body. Autosaves a draft as
 * you type. `?edit=<id>` edits an existing note in place.
 */
export function WriteScreen() {
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const flow = useComposeFlow();
  const editing = useJournalStore((s) => (edit ? s.notes.find((n) => n.id === edit) : undefined));
  const draft = useJournalStore((s) => s.draft);
  const draftMood = useJournalStore((s) => s.draftMood);
  const { saveNote, updateNote, saveDraft, clearDraft } = useJournalStore.getState();

  const resume = draft && (draft.editingId ?? null) === (edit ?? null) ? draft : null;
  const [title, setTitle] = useState(resume?.title ?? editing?.title ?? '');
  const [body, setBody] = useState(resume?.body ?? editing?.body ?? '');
  const mood = editing ? editing.mood : (resume?.mood ?? draftMood);
  const stamp = useMemo(
    () => noteStamp(editing ? new Date(editing.createdAt) : new Date()),
    [editing],
  );
  const canSave = body.trim().length > 0 || title.trim().length > 0;
  const saving = useRef(false);

  // Autosave the draft (debounced) so an unfinished note survives closing the app.
  useEffect(() => {
    if (saving.current) return;
    const t = setTimeout(() => {
      if (!saving.current) saveDraft({ mood, title, body, editingId: edit });
    }, 600);
    return () => clearTimeout(t);
  }, [title, body, mood, edit, saveDraft]);

  const done = () => {
    if (!canSave || saving.current) return;
    saving.current = true;
    haptics.success();

    if (editing) {
      updateNote(editing.id, { title, body });
      router.back();
      return;
    }

    const flagged = needsSupport(`${title} ${body}`);
    const note = saveNote({ title, body, flagged });
    clearDraft();
    if (flagged) {
      router.replace(flow.support);
      return;
    }
    checkPaws();
    router.replace({ pathname: flow.reading as never, params: { id: note.id } });
  };

  const words = `${title} ${body}`.trim().split(/\s+/).filter(Boolean).length;

  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.bar}>
          <IconButton name="back" label="Back" onPress={() => router.back()} />
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !canSave }}
            disabled={!canSave}
            onPress={done}
            style={[styles.done, !canSave && styles.disabled]}
          >
            <AppText variant="label" color="white">
              {editing ? 'Save' : 'Done'}
            </AppText>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.meta}>
            {mood && (
              <View style={styles.chip}>
                <MoodFace mood={mood} size={18} />
                <AppText variant="caption" color="inkSoft">
                  {moodLabel(mood)}
                </AppText>
              </View>
            )}
            <AppText variant="caption" color="inkQuiet">
              {editing ? `${stamp} · editing` : stamp}
            </AppText>
          </View>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Title (optional)"
            placeholderTextColor={colors.line}
            style={styles.title}
            maxLength={80}
            returnKeyType="next"
            accessibilityLabel="Note title"
          />
          <TextInput
            value={body}
            onChangeText={setBody}
            placeholder="What’s on your mind? One line is enough."
            placeholderTextColor={colors.inkQuiet}
            style={styles.body}
            multiline
            autoFocus={!editing}
            textAlignVertical="top"
            accessibilityLabel="Note"
          />
        </ScrollView>
        <View style={styles.footer}>
          <View style={styles.privacy}>
            <Icon name="lock" size={14} color="inkQuiet" />
            <AppText variant="caption" color="inkQuiet">
              Only you and Libo
            </AppText>
          </View>
          {words > 0 ? (
            <AppText
              variant="caption"
              color="inkQuiet"
            >{`${words} ${words === 1 ? 'word' : 'words'}`}</AppText>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: PAGE_PADDING,
    height: 56,
  },
  done: {
    height: 38,
    paddingHorizontal: 18,
    borderRadius: radius.pill,
    backgroundColor: colors.black,
    justifyContent: 'center',
  },
  disabled: { opacity: 0.3 },
  content: { paddingHorizontal: PAGE_PADDING, paddingTop: 12, gap: 10 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  title: {
    outlineWidth: 0,
    fontFamily: fonts.display,
    fontSize: 26,
    color: colors.ink,
    paddingVertical: 4,
  },
  body: {
    outlineWidth: 0,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 26,
    color: colors.inkSoft,
    minHeight: 240,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PAGE_PADDING,
    paddingVertical: 10,
  },
  privacy: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
