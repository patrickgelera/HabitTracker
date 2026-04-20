import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

export default function ProgressRing({ progress = 0, size = 72, strokeWidth = 6 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const filled = (progress / 100) * circumference;

  // Pure RN fallback — simple circle overlay using border trick
  const angle = (progress / 100) * 360;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <View style={[styles.track, { width: size, height: size, borderRadius: size / 2, borderWidth: strokeWidth, borderColor: COLORS.border }]} />
      <View style={[styles.fill, {
        width: size, height: size, borderRadius: size / 2,
        borderWidth: strokeWidth, borderColor: COLORS.primary,
        borderRightColor: progress > 75 ? COLORS.primary : 'transparent',
        borderBottomColor: progress > 50 ? COLORS.primary : 'transparent',
        borderLeftColor: progress > 25 ? COLORS.primary : 'transparent',
        transform: [{ rotate: '-90deg' }],
      }]} />
      <View style={styles.label}>
        <Text style={[styles.percent, { fontSize: size * 0.22 }]}>{progress}%</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
  track: { position: 'absolute' },
  fill: { position: 'absolute' },
  label: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  percent: { fontWeight: '800', color: COLORS.primary },
});
