import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { colors, type ColorToken } from '@/theme';

type Props = {
  children: ReactNode;
  background?: ColorToken;
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
  statusBar?: 'dark' | 'light';
};

/** Root container for every screen: safe areas, background and status bar style. */
export function Screen({
  children,
  background = 'background',
  edges = ['top', 'bottom'],
  style,
  statusBar = 'dark',
}: Props) {
  return (
    <View style={[styles.fill, { backgroundColor: colors[background] }]}>
      <StatusBar style={statusBar} />
      <SafeAreaView edges={edges} style={[styles.fill, style]}>
        {children}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
