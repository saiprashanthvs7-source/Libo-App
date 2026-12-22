import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Icon, Sheet } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { colors, radius } from '@/theme';

import { useMeTimeAccess } from '../access';
import { ME_TIME_SOUNDS, type MeTimeSound } from '../model/sounds';

/** "Sound · Plays quietly. Fades out at the end." Tap plays it now (crossfade). */
export function SoundSheet({
  visible,
  value,
  onChange,
  onClose,
}: {
  visible: boolean;
  value: MeTimeSound['id'];
  onChange: (id: MeTimeSound['id']) => void;
  onClose: () => void;
}) {
  const access = useMeTimeAccess();
  return (
    <Sheet visible={visible} onClose={onClose} tone="dark">
      <AppText variant="heading" color="white">
        Sound
      </AppText>
      <AppText variant="caption" color="inkQuiet" style={styles.sub}>
        Plays quietly. Fades out at the end.
      </AppText>
      <View style={styles.grid}>
        {ME_TIME_SOUNDS.map((s) => {
          const on = value === s.id;
          const open = access.soundOpen(s.id);
          return (
            <Pressable
              key={s.id}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${s.label}${open ? '' : ', Libo+'}`}
              onPress={() => {
                haptics.select();
                if (!open) {
                  onClose();
                  router.push('/plus?from=sounds');
                  return;
                }
                onChange(s.id);
              }}
              style={[styles.item, on && styles.itemOn]}
            >
              <Icon
                name={!open ? 'lock' : s.id === 'silence' ? 'soundOff' : on ? 'soundOn' : 'play'}
                size={14}
                color={on ? 'ink' : 'line'}
              />
              <AppText
                variant="caption"
                color={on ? 'ink' : open ? 'white' : 'inkQuiet'}
                numberOfLines={1}
              >
                {s.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      {!access.plus && (
        <AppText variant="caption" color="inkQuiet" style={styles.note}>
          Some sounds unlock with paws, or with Libo+.
        </AppText>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  sub: { marginTop: 4, marginBottom: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  item: {
    width: '48%',
    flexGrow: 1,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.blackSoft,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
  },
  itemOn: { backgroundColor: colors.white },
  note: { marginTop: 14 },
});
