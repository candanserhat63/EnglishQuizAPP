import { DimensionValue, StyleSheet, View } from 'react-native';

import { colors, radius } from '../theme';

interface Props {
  /** 0..1 */
  progress: number;
  color?: string;
  trackColor?: string;
  height?: number;
}

export default function ProgressBar({ progress, color = colors.primary, trackColor = colors.border, height = 8 }: Props) {
  const pct = Math.max(0, Math.min(1, progress)) * 100;
  return (
    <View style={[styles.track, { backgroundColor: trackColor, height }]}>
      <View style={[styles.fill, { width: `${pct}%` as DimensionValue, backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { width: '100%', borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
});
