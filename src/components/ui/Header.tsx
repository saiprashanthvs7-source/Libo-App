import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { PAGE_PADDING } from '@/theme';

import { AppText } from './AppText';
import { IconButton } from './IconButton';

/** Top bar: optional back/close on the left, centred title, optional action on the right. */
export function Header({
  onBack,
  backIcon = 'back',
  title,
  right,
  tone = 'light',
}: {
  onBack?: () => void;
  backIcon?: 'back' | 'close';
  title?: string;
  right?: ReactNode;
  tone?: 'light' | 'dark';
}) {
  return (
    <View style={styles.row}>
      <View style={styles.side}>
        {onBack ? (
          <IconButton
            name={backIcon}
            label={backIcon === 'close' ? 'Close' : 'Back'}
            onPress={onBack}
            tone={tone === 'dark' ? 'dark' : 'light'}
          />
        ) : null}
      </View>
      {title ? (
        <AppText
          variant="label"
          color={tone === 'dark' ? 'white' : 'ink'}
          style={styles.title}
          numberOfLines={1}
        >
          {title}
        </AppText>
      ) : (
        <View style={styles.title} />
      )}
      <View style={[styles.side, styles.right]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PAGE_PADDING - 4,
  },
  side: { minWidth: 44, flexDirection: 'row' },
  right: { justifyContent: 'flex-end' },
  title: { flex: 1, textAlign: 'center' },
});
