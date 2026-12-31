import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText, Header, Icon, Screen, type IconName } from '@/components/ui';
import { colors, PAGE_PADDING, radius } from '@/theme';

const POINTS: { icon: IconName; title: string; body: string }[] = [
  {
    icon: 'lock',
    title: 'Locked before they leave your phone',
    body: 'Notes, moods and Libo’s replies live on your device. Your backup is encrypted with your own key first, so nobody at Libo can read it.',
  },
  {
    icon: 'chat',
    title: 'Libo’s replies',
    body: 'By default Libo answers from replies built into the app. If you turn on personal replies, each new note is sent privately to Libo’s AI just to write that reply and a short story, then forgotten: it isn’t stored on our server or used for training. Turn it off anytime in Settings.',
  },
  {
    icon: 'mail',
    title: 'No posts, no spam',
    body: 'Libo never posts anything for you and never emails you without asking.',
  },
  {
    icon: 'trash',
    title: 'You can leave anytime',
    body: 'Export your notes, or delete your account, backup and everything else from Settings. Deleting is permanent.',
  },
  {
    icon: 'heart',
    title: 'Not a replacement for care',
    body: 'Libo is a journal, not a therapist. If you are in crisis in India, call Tele-MANAS on 14416, or 112 in an emergency.',
  },
];

export function PrivacyScreen() {
  return (
    <Screen background="surfaceMuted">
      <Header onBack={() => router.back()} title="Privacy" />
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="titleBold">What you write here stays between us.</AppText>
        {POINTS.map((p) => (
          <View key={p.title} style={styles.card}>
            <View style={styles.icon}>
              <Icon name={p.icon} size={18} />
            </View>
            <View style={styles.flex}>
              <AppText variant="label">{p.title}</AppText>
              <AppText variant="bodySmall" color="inkMuted">
                {p.body}
              </AppText>
            </View>
          </View>
        ))}
        <AppText variant="caption" color="inkQuiet">
          The full privacy policy and terms will be linked here before Libo launches on the stores.
        </AppText>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: PAGE_PADDING, paddingBottom: 40, gap: 14 },
  card: {
    flexDirection: 'row',
    gap: 14,
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1, gap: 4 },
});
