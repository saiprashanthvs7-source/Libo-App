import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText, Icon, Sheet } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { colors, radius } from '@/theme';

import { useMeTimeAccess } from '../access';
import {
  ME_TIME_SOUNDS,
  PREVIEW_SECONDS,
  SOUND_CATEGORIES,
  type MeTimeSound,
} from '../model/sounds';

/**
 * "Sound · Plays quietly. Fades out at the end." Sounds are grouped (soothing music,
 * nature, cosy, quiet). Tapping one plays it now (crossfade). A locked sound plays a
 * 20-second preview when `onPreview` is given, otherwise it opens Libo+.
 */
export function SoundSheet({
  visible,
  value,
  onChange,
  onClose,
  onPreview,
  previewing,
}: {
  visible: boolean;
  value: MeTimeSound['id'];
  onChange: (id: MeTimeSound['id']) => void;
  onClose: () => void;
  onPreview?: (id: MeTimeSound['id']) => void;
  previewing?: MeTimeSound['id'] | null;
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
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {SOUND_CATEGORIES.map((cat) => (
          <View key={cat.id} style={styles.section}>
            <AppText variant="eyebrow" color="inkQuiet">
              {cat.label.toUpperCase()}
            </AppText>
            <View style={styles.grid}>
              {ME_TIME_SOUNDS.filter((s) => s.category === cat.id).map((s) => {
                const on = value === s.id || previewing === s.id;
                const open = access.soundOpen(s.id);
                return (
                  <Pressable
                    key={s.id}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: on }}
                    accessibilityLabel={`${s.label}${open ? '' : `, Libo+, ${PREVIEW_SECONDS} second preview`}`}
                    onPress={() => {
                      haptics.select();
                      if (!open) {
                        if (onPreview) {
                          onPreview(s.id);
                          return;
                        }
                        onClose();
                        router.push('/plus?from=sounds');
                        return;
                      }
                      onChange(s.id);
                    }}
                    style={[styles.item, on && styles.itemOn]}
                  >
                    <Icon
                      name={s.id === 'silence' ? 'soundOff' : on ? 'soundOn' : 'play'}
                      size={14}
                      color={on ? 'ink' : 'line'}
                    />
                    <View style={styles.itemText}>
                      <AppText variant="caption" color={on ? 'ink' : 'white'} numberOfLines={1}>
                        {s.label}
                      </AppText>
                      {!open && (
                        <AppText variant="caption" color={on ? 'inkMuted' : 'inkQuiet'}>
                          {previewing === s.id
                            ? 'Previewing'
                            : `Preview ${PREVIEW_SECONDS}s · Libo+`}
                        </AppText>
                      )}
                    </View>
                    {!open && <Icon name="lock" size={12} color={on ? 'ink' : 'inkQuiet'} />}
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>
      {!access.plus && (
        <AppText variant="caption" color="inkQuiet" style={styles.note}>
          Locked sounds play a 20-second preview. Earn them with paws, or get them all with Libo+.
        </AppText>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  sub: { marginTop: 4, marginBottom: 8 },
  scroll: { maxHeight: 420 },
  section: { gap: 10, marginTop: 12 },
  itemText: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  item: {
    width: '48%',
    flexGrow: 1,
    minHeight: 52,
    paddingVertical: 8,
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
