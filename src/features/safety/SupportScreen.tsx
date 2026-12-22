import { router } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { AppText, Button, Icon, Screen } from '@/components/ui';
import { useComposeFlow } from '@/features/journal/flow';
import { colors, PAGE_PADDING, radius } from '@/theme';

import { SUPPORT_LINES } from './detect';

/**
 * Shown instead of Libo's reply when a note may signal crisis. Calm, short,
 * and practical: no paw, story or upsell. The note is still saved.
 */
export function SupportScreen() {
  const flow = useComposeFlow();
  return (
    <Screen background="surfaceMuted">
      <ScrollView contentContainerStyle={styles.content}>
        <Animated.View entering={FadeIn.duration(600)} style={styles.head}>
          <AppText variant="eyebrow" color="inkQuiet">
            LIBO
          </AppText>
          <AppText variant="titleBold" accessibilityRole="header">
            Thank you for telling me.
          </AppText>
          <AppText variant="body" color="inkSoft">
            What you wrote sounds really heavy. You don’t have to carry it alone tonight. Talking to
            a real person can help, right now.
          </AppText>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(500).delay(300)} style={styles.card}>
          {SUPPORT_LINES.map((l, i) => (
            <Pressable
              key={l.name}
              accessibilityRole="button"
              accessibilityLabel={`Call ${l.name}, ${l.phone}`}
              onPress={() => Linking.openURL(`tel:${l.phone}`).catch(() => {})}
              style={[styles.row, i > 0 && styles.rowLine]}
            >
              <View style={styles.phone}>
                <Icon name="phone" size={18} color="white" />
              </View>
              <View style={styles.flex}>
                <AppText variant="label">{`${l.name} · ${l.phone}`}</AppText>
                <AppText variant="caption" color="inkQuiet">
                  {l.detail}
                </AppText>
              </View>
              <Icon name="chevronRight" size={18} color="inkQuiet" />
            </Pressable>
          ))}
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(500).delay(450)} style={styles.tips}>
          <AppText variant="label">You could also</AppText>
          <AppText variant="bodySmall" color="inkSoft">
            · Message or call someone you trust and tell them you’re having a hard time.
          </AppText>
          <AppText variant="bodySmall" color="inkSoft">
            · If you are outside India, contact your local emergency number or a local helpline.
          </AppText>
          <AppText variant="bodySmall" color="inkSoft">
            · Stay somewhere safe, near other people if you can.
          </AppText>
        </Animated.View>

        <AppText variant="caption" color="inkQuiet" style={styles.note}>
          Your note is saved on your wall. Libo isn’t a therapist and can’t help in an emergency.
        </AppText>
      </ScrollView>
      <View style={styles.footer}>
        <Button
          label="Call Tele-MANAS · 14416"
          onPress={() => Linking.openURL('tel:14416').catch(() => {})}
        />
        <Button
          label="Back to my wall"
          variant="ghost"
          onPress={() => (flow.inApp ? router.dismissTo('/home') : router.replace(flow.after))}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: PAGE_PADDING, paddingTop: 40, gap: 24 },
  head: { gap: 10 },
  card: { borderRadius: radius.lg, backgroundColor: colors.white, paddingHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16 },
  rowLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.divider },
  phone: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1, gap: 2 },
  tips: { gap: 8 },
  note: { marginTop: 4 },
  footer: { paddingHorizontal: PAGE_PADDING, paddingBottom: 12, gap: 4 },
});
