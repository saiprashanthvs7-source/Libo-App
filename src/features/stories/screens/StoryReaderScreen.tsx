import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AppText, Button, Icon, IconButton, Screen } from '@/components/ui';
import { checkPaws } from '@/features/rewards/progress';
import { haptics } from '@/lib/haptics';
import { colors, fonts, PAGE_PADDING, radius } from '@/theme';

import { StoryShape } from '../components/StoryShape';
import { COLLECTIONS, STORY_BY_ID } from '../model/catalog';
import { useStoriesStore } from '../store';

/**
 * Dark full-screen reader: a cover, three slides (the idea, the research, the
 * shift), then a sourced quote or a takeaway. Tap right for next, left for back.
 * Finishing marks the story read and may unlock a paw.
 */
export function StoryReaderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const story = STORY_BY_ID[id];
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(0);
  const [done, setDone] = useState(false);
  const saved = useStoriesStore((s) => s.saved.includes(id));
  const { toggleSaved, markFinished } = useStoriesStore.getState();
  const drift = useSharedValue(0);

  const pages = story ? 2 + story.slides.length : 0; // cover + slides + ending
  useEffect(() => {
    drift.value = withTiming(page, { duration: 600 });
  }, [page, drift]);
  const bg = useAnimatedStyle(() => ({
    transform: [{ translateX: -drift.value * 18 }, { rotate: `${drift.value * 4}deg` }],
  }));

  const nextInCollection = useMemo(() => {
    const c = COLLECTIONS.find((x) => x.storyIds.includes(id));
    if (!c) return null;
    const i = c.storyIds.indexOf(id);
    const nid = c.storyIds[i + 1];
    return nid ? STORY_BY_ID[nid] : null;
  }, [id]);

  if (!story) return null;

  const close = () => (router.canGoBack() ? router.back() : router.replace('/stories'));

  const finish = () => {
    markFinished(story.id);
    haptics.success();
    const fresh = checkPaws();
    if (fresh.length) {
      router.replace(`/paw/${fresh[0]}?celebrate=1`);
      return;
    }
    setDone(true);
  };

  const go = (dir: 1 | -1) => {
    if (dir === 1 && page === pages - 1) {
      finish();
      return;
    }
    const next = Math.max(0, Math.min(pages - 1, page + dir));
    if (next !== page) {
      haptics.select();
      setPage(next);
    }
  };

  if (done) {
    return (
      <Screen background="black" statusBar="light">
        <View style={styles.doneWrap}>
          <Animated.View entering={FadeIn.duration(500)} style={styles.doneHead}>
            <StoryShape shape={story.shape} size={72} />
            <AppText variant="eyebrow" color="inkQuiet" align="center">
              STORY READ
            </AppText>
            <AppText variant="titleBold" color="white" align="center">
              {`You sat with ${story.author.split(' · ')[0]}.`}
            </AppText>
          </Animated.View>
          <Animated.View entering={FadeInDown.duration(500).delay(200)} style={styles.doneCards}>
            <AppText variant="label" color="line">
              Try what you just read?
            </AppText>
            <Action
              icon="arrowUpRight"
              title="Sit quietly with Libo · 3 min"
              sub="Me time, with a soft sound to hold on to"
              onPress={() => router.replace('/me-time')}
            />
            <Action
              icon="edit"
              title="Write what came up"
              sub="One line is enough"
              onPress={() => router.replace('/compose/mood')}
            />
          </Animated.View>
        </View>
        <View style={styles.footer}>
          <Button label="Back to home" variant="light" onPress={() => router.dismissTo('/home')} />
          {nextInCollection ? (
            <Button
              label={`Next: ${nextInCollection.title}`}
              variant="ghostLight"
              onPress={() => router.replace(`/story/${nextInCollection.id}`)}
            />
          ) : null}
        </View>
      </Screen>
    );
  }

  const slide = page >= 1 && page <= story.slides.length ? story.slides[page - 1] : null;
  const isEnd = page === pages - 1;

  return (
    <Screen background="black" statusBar="light">
      <Animated.View style={[styles.bgShape, bg]} pointerEvents="none">
        <View style={{ opacity: 0.07 }}>
          <StoryShape shape={story.shape} size={width * 0.9} />
        </View>
      </Animated.View>

      <View style={styles.progress} accessibilityLabel={`Page ${page + 1} of ${pages}`}>
        {Array.from({ length: pages }, (_, i) => (
          <View key={i} style={[styles.seg, i <= page && styles.segOn]} />
        ))}
      </View>
      <View style={styles.titleRow}>
        <AppText variant="caption" color="inkQuiet" numberOfLines={1} style={styles.flex}>
          {story.title}
        </AppText>
        <IconButton name="close" label="Close story" onPress={close} tone="clearLight" size={36} />
      </View>

      <View style={styles.stage}>
        <Animated.View key={page} entering={FadeIn.duration(350)} style={styles.page}>
          {page === 0 && (
            <View style={styles.cover}>
              <StoryShape shape={story.shape} size={120} />
              <View style={styles.coverText}>
                <AppText variant="eyebrow" color="inkQuiet">
                  {`${story.topic.toUpperCase()} · ${story.slides.length + 1} SLIDES · ${story.readMinutes} MIN`}
                </AppText>
                <AppText style={styles.coverTitle}>{story.title}</AppText>
                <AppText variant="body" color="line">
                  {story.description}
                </AppText>
                <AppText variant="caption" color="inkQuiet">
                  {story.author}
                </AppText>
              </View>
            </View>
          )}
          {slide && (
            <View style={styles.slide}>
              <AppText variant="eyebrow" color="inkQuiet">
                {slide.kind === 'idea'
                  ? 'THE IDEA'
                  : slide.kind === 'research'
                    ? 'THE RESEARCH'
                    : 'THE SHIFT'}
              </AppText>
              <AppText style={styles.lead}>{slide.lead}</AppText>
              {slide.body ? (
                <AppText variant="body" color="line" style={styles.slideBody}>
                  {slide.body}
                </AppText>
              ) : null}
              {slide.source ? (
                <AppText variant="caption" color="inkQuiet">
                  {slide.source}
                </AppText>
              ) : null}
            </View>
          )}
          {isEnd && (
            <View style={styles.slide}>
              {story.ending.kind === 'quote' ? (
                <>
                  <AppText style={styles.quoteMark}>“</AppText>
                  <AppText style={styles.lead}>{story.ending.text}</AppText>
                  <AppText variant="label" color="white">{`— ${story.ending.author}`}</AppText>
                  <AppText variant="caption" color="inkQuiet">
                    {story.ending.source}
                  </AppText>
                </>
              ) : (
                <>
                  <AppText variant="eyebrow" color="inkQuiet">
                    TRY THIS TONIGHT
                  </AppText>
                  <AppText style={styles.lead}>{story.ending.text}</AppText>
                  <AppText variant="caption" color="inkQuiet">
                    {story.ending.source}
                  </AppText>
                </>
              )}
            </View>
          )}
        </Animated.View>

        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          <View style={styles.tapRow}>
            <Pressable
              style={styles.tapLeft}
              onPress={() => go(-1)}
              accessibilityLabel="Previous"
              accessibilityRole="button"
            />
            <Pressable
              style={styles.tapRight}
              onPress={() => go(1)}
              accessibilityLabel={isEnd ? 'Finish story' : 'Next'}
              accessibilityRole="button"
            />
          </View>
        </View>
      </View>

      <View style={styles.bottom}>
        {isEnd ? (
          <View style={styles.endActions}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                haptics.select();
                toggleSaved(story.id);
              }}
              style={styles.endBtn}
            >
              <Icon name="bookmark" size={18} color={saved ? 'sparkle' : 'white'} />
              <AppText variant="label" color="white">
                {saved ? 'Saved' : 'Save'}
              </AppText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                const text =
                  story.ending.kind === 'quote'
                    ? `“${story.ending.text}” — ${story.ending.author}`
                    : story.ending.text;
                Share.share({ message: `${text}\n\nfrom Libo` }).catch(() => {});
              }}
              style={styles.endBtn}
            >
              <Icon name="share" size={18} color="white" />
              <AppText variant="label" color="white">
                Share
              </AppText>
            </Pressable>
          </View>
        ) : null}
        <AppText variant="caption" color="inkQuiet" align="center">
          {page === 0
            ? 'Tap to begin  →'
            : isEnd
              ? 'Tap to finish'
              : 'Tap right for next · left for back'}
        </AppText>
      </View>
    </Screen>
  );
}

function Action({
  icon,
  title,
  sub,
  onPress,
}: {
  icon: 'arrowUpRight' | 'edit';
  title: string;
  sub: string;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.action}>
      <View style={styles.actionIcon}>
        <Icon name={icon} size={18} color="white" />
      </View>
      <View style={styles.flex}>
        <AppText variant="label" color="white">
          {title}
        </AppText>
        <AppText variant="caption" color="inkQuiet">
          {sub}
        </AppText>
      </View>
      <Icon name="chevronRight" size={16} color="inkQuiet" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bgShape: { position: 'absolute', top: '22%', left: '5%' },
  progress: { flexDirection: 'row', gap: 6, paddingHorizontal: PAGE_PADDING, paddingTop: 12 },
  seg: { flex: 1, height: 3, borderRadius: 2, backgroundColor: colors.blackLine },
  segOn: { backgroundColor: colors.white },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: PAGE_PADDING,
    paddingRight: 12,
    height: 48,
  },
  stage: { flex: 1 },
  page: { flex: 1, paddingHorizontal: PAGE_PADDING, justifyContent: 'center' },
  cover: { flex: 1, justifyContent: 'space-between', paddingVertical: 32 },
  coverText: { gap: 12 },
  coverTitle: { fontFamily: fonts.display, fontSize: 34, lineHeight: 39, color: colors.white },
  slide: { gap: 16 },
  lead: { fontFamily: fonts.display, fontSize: 27, lineHeight: 34, color: colors.cream },
  slideBody: { fontSize: 16.5, lineHeight: 25 },
  quoteMark: {
    fontFamily: fonts.display,
    fontSize: 64,
    lineHeight: 64,
    color: colors.inkMuted,
    marginBottom: -20,
  },
  tapRow: { flex: 1, flexDirection: 'row' },
  tapLeft: { flex: 1 },
  tapRight: { flex: 2 },
  bottom: { paddingHorizontal: PAGE_PADDING, paddingBottom: 14, gap: 14 },
  endActions: { flexDirection: 'row', gap: 12 },
  endBtn: {
    flex: 1,
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.blackSoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  doneWrap: { flex: 1, justifyContent: 'center', paddingHorizontal: PAGE_PADDING, gap: 32 },
  doneHead: { alignItems: 'center', gap: 10 },
  doneCards: { gap: 10 },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: colors.blackRaised,
  },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.blackSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { paddingHorizontal: PAGE_PADDING, paddingBottom: 12, gap: 4 },
});
