import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { AppText, Button, Screen } from '@/components/ui';
import { TopBar } from '@/features/onboarding/components/TopBar';
import { haptics } from '@/lib/haptics';
import { colors, PAGE_PADDING, radius } from '@/theme';

import { MoodFace } from '../components/MoodFace';
import { MOODS } from '../model/mood';
import { useComposeFlow } from '../flow';
import { useJournalStore } from '../store';

/** "Before you write": a 2 × 3 grid of mood emoji. Start writing appears once a mood is picked. */
export function MoodScreen() {
  const mood = useJournalStore((s) => s.draftMood);
  const setMood = useJournalStore((s) => s.setDraftMood);
  const flow = useComposeFlow();
  return (
    <Screen>
      <TopBar onBack={() => router.back()} />
      <Animated.View entering={FadeInDown.duration(450)} style={styles.head}>
        <AppText variant="eyebrow" color="inkQuiet">
          BEFORE YOU WRITE
        </AppText>
        <AppText variant="title" accessibilityRole="header">
          How are you feeling?
        </AppText>
      </Animated.View>
      <View style={styles.grid} accessibilityRole="radiogroup">
        {MOODS.map((m) => {
          const on = mood === m.id;
          return (
            <Pressable
              key={m.id}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={m.label}
              onPress={() => {
                haptics.select();
                setMood(m.id);
              }}
              style={[styles.tile, on && styles.tileOn]}
            >
              <View style={styles.tileInner}>
                <MoodFace mood={m.id} size={44} inverted={on} />
                <AppText variant="label" color={on ? 'white' : 'inkSoft'} align="center">
                  {m.label}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.footer}>
        {mood && (
          <Animated.View entering={FadeIn.duration(320)}>
            <Button label="Start writing" onPress={() => router.push(flow.write)} />
          </Animated.View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: PAGE_PADDING, marginTop: 24, gap: 8 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingHorizontal: PAGE_PADDING,
    marginTop: 28,
  },
  // two columns of equal tiles; the face and label sit dead centre in each
  tile: {
    flexBasis: '46%',
    flexGrow: 1,
    height: 124,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileInner: { alignItems: 'center', justifyContent: 'center', gap: 10 },
  tileOn: { backgroundColor: colors.black, borderColor: colors.black },
  footer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: PAGE_PADDING,
    paddingBottom: 12,
  },
});
