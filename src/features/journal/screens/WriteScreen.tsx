import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { AppText, Icon, Screen } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { noteStamp } from '@/lib/date';
import { colors, fonts, PAGE_PADDING, radius } from '@/theme';

import { MoodFace } from '../components/MoodFace';
import { moodLabel } from '../model/mood';
import { useJournalStore } from '../store';

/** The first-note editor: mood chip, timestamp, title, body. Done saves and hands the note to Libo. */
export function WriteScreen() {
  const mood = useJournalStore((s) => s.draftMood);
  const saveNote = useJournalStore((s) => s.saveNote);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const stamp = useMemo(() => noteStamp(), []);
  const canSave = body.trim().length > 0 || title.trim().length > 0;

  const done = () => {
    if (!canSave) return;
    haptics.success();
    saveNote({ title, body });
    router.replace('/reading');
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.bar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => router.back()}
            style={styles.round}
          >
            <Icon name="back" size={20} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !canSave }}
            disabled={!canSave}
            onPress={done}
            style={[styles.done, !canSave && styles.disabled]}
          >
            <AppText variant="label" color="white">
              Done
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
              {stamp}
            </AppText>
          </View>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Give it a title"
            placeholderTextColor={colors.line}
            style={styles.title}
            maxLength={60}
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
            autoFocus
            textAlignVertical="top"
            accessibilityLabel="Note"
          />
        </ScrollView>
        <View style={styles.privacy}>
          <Icon name="lock" size={14} color="inkQuiet" />
          <AppText variant="caption" color="inkQuiet">
            Only you and Libo
          </AppText>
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
    height: 52,
  },
  round: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.backButton,
    alignItems: 'center',
    justifyContent: 'center',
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
    minHeight: 220,
  },
  privacy: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
  },
});
