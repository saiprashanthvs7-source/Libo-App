import { router } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';

import { AppText, Button, Header, Icon, Screen } from '@/components/ui';
import { clock, mmss, shortDate } from '@/lib/date';
import { colors, PAGE_PADDING, radius } from '@/theme';

import { soundLabel } from '../model/sounds';
import { useMeTimeStore } from '../store';

export function MeTimeHistoryScreen() {
  const sessions = useMeTimeStore((s) => s.sessions);
  const total = Math.round(sessions.reduce((t, s) => t + s.seconds, 0) / 60);
  return (
    <Screen background="surfaceMuted">
      <Header onBack={() => router.back()} title="Me time history" />
      <FlatList
        data={sessions}
        keyExtractor={(s) => s.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          sessions.length ? (
            <AppText
              variant="heading"
              style={styles.total}
            >{`${total} quiet minutes, ${sessions.length} sessions`}</AppText>
          ) : undefined
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <AppText variant="heading" align="center">
              No quiet minutes yet.
            </AppText>
            <AppText variant="bodySmall" color="inkMuted" align="center">
              Five minutes with yourself, no tasks, nothing to finish.
            </AppText>
            <Button label="Start Me time" onPress={() => router.replace('/me-time')} />
          </View>
        }
        renderItem={({ item }) => {
          const d = new Date(item.startedAt);
          return (
            <View style={styles.row}>
              <Icon
                name={item.completed ? 'check' : 'clock'}
                size={18}
                color={item.completed ? 'success' : 'inkQuiet'}
              />
              <View style={styles.flex}>
                <AppText variant="label">{mmss(item.seconds)}</AppText>
                <AppText
                  variant="caption"
                  color="inkQuiet"
                >{`${shortDate(d)} · ${clock(d.getHours(), d.getMinutes())} · ${soundLabel(item.sound)}`}</AppText>
              </View>
            </View>
          );
        }}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: PAGE_PADDING, paddingBottom: 40 },
  total: { marginBottom: 14 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: colors.white,
  },
  flex: { flex: 1, gap: 2 },
  sep: { height: 8 },
  empty: { gap: 12, marginTop: 60 },
});
