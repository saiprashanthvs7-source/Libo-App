import { router } from 'expo-router';
import { pawHref } from '@/features/rewards/actions';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppText, Icon, IconButton, ProgressBar, Screen } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { colors, PAGE_PADDING, radius } from '@/theme';

import { PawImage } from '../components/PawImage';
import { nextPaw, PAWS, type PawTier } from '../model/paws';
import { useOwnedPaws, useProgressSnapshot } from '../progress';
import { useRewardsStore } from '../store';

/** "your paws." The collection: next paw on top, then a 3-column grid of all 12. */
export function PawsScreen() {
  const owned = useOwnedPaws();
  const pending = useRewardsStore((s) => s.pending);
  const snap = useProgressSnapshot();
  const next = nextPaw(snap, [...owned, ...pending]);
  const [have, need] = next ? next.progress(snap) : [0, 1];

  return (
    <Screen background="surface">
      <View style={styles.head}>
        <View style={styles.headText}>
          <AppText variant="titleBold" accessibilityRole="header">
            your paws.
          </AppText>
          <AppText variant="bodySmall" color="inkQuiet">
            {owned.length === 0
              ? 'Every small thing you do for yourself earns one.'
              : `${owned.length} of ${PAWS.length} collected · keep showing up`}
          </AppText>
        </View>
        <IconButton name="close" label="Close" onPress={() => router.back()} tone="light" />
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {pending.length > 0 && (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push(pawHref(pending[0], 'paws'))}
            style={[styles.next, styles.ready]}
          >
            <Icon name="sparkle" size={22} color="ink" />
            <View style={styles.nextText}>
              <AppText variant="eyebrow" color="inkMuted">
                READY TO COLLECT
              </AppText>
              <AppText variant="heading">{`${pending.length} paw${pending.length > 1 ? 's' : ''} waiting`}</AppText>
            </View>
            <Icon name="chevronRight" size={18} />
          </Pressable>
        )}
        {next && (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push(`/paw/${next.id}`)}
            style={styles.next}
          >
            <PawImage paw={next} width={56} />
            <View style={styles.nextText}>
              <AppText variant="eyebrow" color="inkQuiet">
                NEXT PAW
              </AppText>
              <AppText variant="heading" color="white">
                {next.name}
              </AppText>
              <AppText variant="caption" color="line">
                {next.rule}
              </AppText>
              <View style={styles.nextBar}>
                <View style={styles.flex}>
                  <ProgressBar value={have / need} track="blackLine" fill="cream" height={5} />
                </View>
                <AppText variant="caption" color="line">
                  {next.id === 'thumbs-up' ? `${Math.floor(have / 60)}/5 min` : `${have}/${need}`}
                </AppText>
              </View>
            </View>
          </Pressable>
        )}
        {TIERS.map((tier) => {
          const paws = PAWS.filter((p) => p.tier === tier.id);
          const have = paws.filter((p) => owned.includes(p.id)).length;
          return (
            <View key={tier.id} style={styles.tier}>
              <View style={styles.tierHead}>
                <AppText variant="eyebrow" color="inkQuiet">
                  {tier.label}
                </AppText>
                <AppText variant="caption" color="inkQuiet">{`${have}/${paws.length}`}</AppText>
              </View>
              <View style={styles.grid}>
                {paws.map((paw, i) => {
                  const got = owned.includes(paw.id);
                  return (
                    <Animated.View
                      key={paw.id}
                      entering={FadeInDown.delay(i * 30).duration(300)}
                      style={styles.cell}
                    >
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`${paw.name}, ${got ? 'collected' : 'locked'}. ${paw.rule}`}
                        onPress={() => {
                          haptics.select();
                          router.push(`/paw/${paw.id}`);
                        }}
                        style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
                      >
                        {!got && (
                          <View style={styles.tileLock}>
                            <Icon name="lock" size={12} color="inkQuiet" />
                          </View>
                        )}
                        <PawImage paw={paw} width={64} locked={!got} />
                        <AppText
                          variant="label"
                          align="center"
                          color={got ? 'ink' : 'inkQuiet'}
                          numberOfLines={1}
                        >
                          {got ? paw.name : '???'}
                        </AppText>
                        <AppText
                          variant="caption"
                          align="center"
                          color="inkQuiet"
                          numberOfLines={2}
                          style={styles.rule}
                        >
                          {paw.rule}
                        </AppText>
                      </Pressable>
                    </Animated.View>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </Screen>
  );
}

/** The paw wall is grouped by how far along the ladder each paw sits. */
const TIERS: { id: PawTier; label: string }[] = [
  { id: 1, label: 'FIRST STEPS' },
  { id: 2, label: 'YOUR FIRST WEEK' },
  { id: 3, label: 'A HABIT FORMING' },
  { id: 4, label: 'THE DEVOTED' },
];

const styles = StyleSheet.create({
  tier: { gap: 10, marginTop: 18 },
  tierHead: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 },
  head: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: PAGE_PADDING,
    paddingTop: 12,
    paddingBottom: 8,
  },
  headText: { flex: 1, gap: 2 },
  content: { paddingHorizontal: PAGE_PADDING, paddingBottom: 40, gap: 14 },
  next: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.black,
  },
  ready: { backgroundColor: colors.cream },
  nextText: { flex: 1, gap: 2 },
  nextBar: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  flex: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5 },
  cell: { width: '33.333%', padding: 5 },
  tile: {
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    alignItems: 'center',
    paddingTop: 14,
    paddingBottom: 12,
    paddingHorizontal: 6,
    gap: 4,
    minHeight: 160,
  },
  tileLock: { position: 'absolute', top: 10, right: 10 },
  rule: { fontSize: 11, lineHeight: 14 },
  pressed: { opacity: 0.8 },
});
