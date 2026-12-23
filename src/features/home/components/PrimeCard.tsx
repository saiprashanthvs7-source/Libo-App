import { router } from 'expo-router';
import { pawHref } from '@/features/rewards/actions';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppText, Button, Icon } from '@/components/ui';
import { soundLabel } from '@/features/metime/model/sounds';
import { useMeTimeStore } from '@/features/metime/store';
import { PawImage } from '@/features/rewards/components/PawImage';
import { PAW_BY_ID } from '@/features/rewards/model/paws';
import { StoryShape } from '@/features/stories/components/StoryShape';
import { STORY_BY_ID } from '@/features/stories/model/catalog';
import { useStoriesStore } from '@/features/stories/store';
import { clock, mmss } from '@/lib/date';
import { colors, radius } from '@/theme';

import type { Prime } from '../model/prime';

/** The single card Home shows. Each variant has one main action and at most one quiet one. */
export const PrimeCard = memo(function PrimeCard({
  prime,
  knockLabel,
}: {
  prime: Prime;
  knockLabel: string;
}) {
  const sound = useMeTimeStore((s) => s.sound);
  const length = useMeTimeStore((s) => s.length);
  const toggleSaved = useStoriesStore((s) => s.toggleSaved);
  const saved = useStoriesStore((s) => s.saved);

  switch (prime.kind) {
    case 'first-note':
      return null;

    case 'paw-ready': {
      const paw = PAW_BY_ID[prime.pawId];
      return (
        <Card tone="cream">
          <View style={styles.row}>
            <PawImage paw={paw} width={58} />
            <View style={styles.flex}>
              <AppText variant="eyebrow" color="inkMuted">
                READY TO COLLECT
              </AppText>
              <AppText variant="heading">{`${paw.name} is yours`}</AppText>
              <AppText variant="caption" color="inkMuted">
                {paw.identity}
              </AppText>
            </View>
          </View>
          <Button
            label="Collect paw"
            compact
            onPress={() => router.push(pawHref(paw.id, 'home'))}
          />
        </Card>
      );
    }

    case 'reward': {
      const { paw, have, need } = prime;
      const left = need - have;
      const title =
        paw.id === 'yo'
          ? 'Your first note earns a paw'
          : paw.action === 'write'
            ? `${left} ${left === 1 ? 'note' : 'notes'} away from ${paw.name}`
            : paw.rule;
      return (
        <Card>
          <View style={styles.row}>
            <View style={styles.pawWell}>
              <PawImage paw={paw} width={44} />
            </View>
            <View style={styles.flex}>
              <AppText variant="eyebrow" color="inkQuiet">
                {`NEXT PAW · ${paw.name.toUpperCase()}`}
              </AppText>
              <AppText variant="heading" numberOfLines={2}>
                {title}
              </AppText>
              {need > 1 && need <= 12 ? (
                <View style={styles.dotsRow}>
                  {Array.from({ length: need }, (_, i) => (
                    <View key={i} style={[styles.dot, i < have && styles.dotOn]} />
                  ))}
                  <AppText variant="caption" color="inkQuiet">{`${have} of ${need}`}</AppText>
                </View>
              ) : null}
            </View>
          </View>
          <View style={styles.actions}>
            {paw.action === 'write' ? (
              <Button label="Write one line" compact onPress={() => router.push('/compose/mood')} />
            ) : (
              <Button
                label={paw.actionLabel}
                compact
                onPress={() => router.push(`/paw/${paw.id}`)}
              />
            )}
            <Button
              label="See paws"
              compact
              variant="secondary"
              onPress={() => router.push('/paws')}
            />
          </View>
        </Card>
      );
    }

    case 'story': {
      const story = STORY_BY_ID[prime.storyId];
      if (!story) return null;
      const isSaved = saved.includes(story.id);
      return (
        <Card tone="dark">
          <View style={styles.row}>
            <View style={styles.flex}>
              <AppText variant="eyebrow" color="inkQuiet">
                {`${story.readMinutes}-MIN READ · FROM YOUR NOTE`}
              </AppText>
              <AppText variant="heading" color="white">
                {story.title}
              </AppText>
              <AppText variant="caption" color="line" numberOfLines={2}>
                {story.description}
              </AppText>
            </View>
            <StoryShape shape={story.shape} size={52} />
          </View>
          <View style={styles.actions}>
            <Button
              label="Read"
              compact
              variant="cream"
              onPress={() => router.push(`/story/${story.id}`)}
            />
            <Button
              label={isSaved ? 'Saved' : 'Save for later'}
              compact
              variant="ghostLight"
              onPress={() => toggleSaved(story.id)}
            />
          </View>
        </Card>
      );
    }

    case 'metime':
      return (
        <Card tone="dark">
          <AppText variant="eyebrow" color="inkQuiet">{`ME TIME · ${length} MIN`}</AppText>
          <AppText variant="heading" color="white">
            You wrote, you read. Now just breathe.
          </AppText>
          <View style={styles.inline}>
            <Icon name="music" size={14} color="line" />
            <AppText
              variant="caption"
              color="line"
            >{`${soundLabel(sound)} · picked for tonight`}</AppText>
          </View>
          <Button
            label="Start Me time"
            compact
            variant="light"
            onPress={() => router.push('/me-time')}
          />
        </Card>
      );

    case 'done':
      return (
        <Card tone="cream">
          <AppText variant="eyebrow" color="inkMuted">
            SEE YOU TONIGHT
          </AppText>
          <AppText variant="heading">{`Libo will knock at ${knockLabel}.`}</AppText>
          <AppText variant="bodySmall" color="inkMuted">
            Nothing else to do today. You looked after yourself.
          </AppText>
        </Card>
      );

    case 'draft': {
      const d = prime.draft;
      const at = new Date(d.updatedAt);
      const words = `${d.title} ${d.body}`.trim().split(/\s+/).filter(Boolean).length;
      return (
        <Card>
          <AppText
            variant="eyebrow"
            color="inkQuiet"
          >{`UNFINISHED · ${clock(at.getHours(), at.getMinutes())}`}</AppText>
          <AppText
            variant="quote"
            numberOfLines={2}
          >{`“${(d.body || d.title).slice(0, 90)}…”`}</AppText>
          <AppText
            variant="caption"
            color="inkQuiet"
          >{`${words} ${words === 1 ? 'word' : 'words'} saved`}</AppText>
          <Button
            label="Continue writing"
            compact
            onPress={() =>
              router.push(d.editingId ? `/compose/write?edit=${d.editingId}` : '/compose/write')
            }
          />
        </Card>
      );
    }

    case 'metime-paused': {
      const p = prime.paused;
      const at = new Date(p.at);
      return (
        <Card tone="dark">
          <AppText
            variant="eyebrow"
            color="inkQuiet"
          >{`ME TIME · PAUSED AT ${clock(at.getHours(), at.getMinutes())}`}</AppText>
          <AppText
            variant="heading"
            color="white"
          >{`You had ${mmss(p.doneSeconds)} with yourself.`}</AppText>
          <AppText
            variant="caption"
            color="line"
          >{`Saved. ${mmss(p.remaining)} left if you want it.`}</AppText>
          <Button
            label={`Finish ${mmss(p.remaining)}`}
            compact
            variant="light"
            onPress={() => router.push('/me-time/session?resume=1')}
          />
        </Card>
      );
    }

    case 'wind-down':
      return (
        <Card tone="dark">
          <AppText variant="eyebrow" color="inkQuiet">
            WIND DOWN
          </AppText>
          <AppText variant="heading" color="white">
            Put the day down in one line, then sleep sounds.
          </AppText>
          <View style={styles.actions}>
            <Button
              label="Write & rest"
              compact
              variant="light"
              onPress={() => router.push('/compose/mood')}
            />
            <Button
              label="Just sleep sounds"
              compact
              variant="ghostLight"
              onPress={() => router.push('/me-time')}
            />
          </View>
        </Card>
      );
  }
});

function Card({
  children,
  tone = 'light',
}: {
  children: React.ReactNode;
  tone?: 'light' | 'dark' | 'cream';
}) {
  return (
    <Animated.View
      entering={FadeInDown.duration(500).delay(250)}
      style={[styles.card, tone === 'dark' && styles.dark, tone === 'cream' && styles.cream]}
    >
      {children}
    </Animated.View>
  );
}

const shadow = {
  shadowColor: '#000',
  shadowOpacity: 0.08,
  shadowRadius: 20,
  shadowOffset: { width: 0, height: 8 },
  elevation: 5,
};

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, backgroundColor: colors.white, padding: 16, gap: 12, ...shadow },
  dark: { backgroundColor: colors.black },
  cream: { backgroundColor: colors.cream },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  flex: { flex: 1, gap: 3 },
  pawWell: {
    width: 64,
    height: 72,
    borderRadius: 14,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  dotsRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.lineSoft },
  dotOn: { backgroundColor: colors.black },
  actions: { flexDirection: 'row', gap: 8 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
