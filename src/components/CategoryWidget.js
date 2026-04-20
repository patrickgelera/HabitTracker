import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { CATEGORY_CONFIG } from '../constants/habits';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';

export default function CategoryWidget({ category, color }) {
  const config = CATEGORY_CONFIG[category] ?? CATEGORY_CONFIG.other;
  const [selected, setSelected] = useState(null);
  const [tipIndex, setTipIndex] = useState(0);

  return (
    <View style={styles.wrapper}>
      {/* Quote */}
      <View style={[styles.quoteCard, { borderLeftColor: color }]}>
        <Text style={styles.quoteText}>"{config.quote}"</Text>
      </View>

      {/* Daily metric */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{config.metric.label}</Text>
        <View style={styles.optionsRow}>
          {config.metric.options.map((opt, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.optionBtn, selected === i && { backgroundColor: color, borderColor: color }]}
              onPress={() => setSelected(i)}
            >
              <Text style={styles.optionText}>{opt}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Tip of the day */}
      <View style={[styles.tipCard, { backgroundColor: color + '15' }]}>
        <Text style={[styles.tipLabel, { color }]}>💡 Tip</Text>
        <Text style={styles.tipText}>{config.tips[tipIndex]}</Text>
        <TouchableOpacity onPress={() => setTipIndex((tipIndex + 1) % config.tips.length)}>
          <Text style={[styles.nextTip, { color }]}>Next tip →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: SIZES.md },
  quoteCard: {
    backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius,
    padding: SIZES.md, borderLeftWidth: 4, ...SHADOWS.small,
  },
  quoteText: { fontSize: 13, color: COLORS.textSecondary, fontStyle: 'italic', lineHeight: 20 },
  card: { backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius, padding: SIZES.lg, ...SHADOWS.small },
  cardTitle: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: SIZES.md },
  optionsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  optionBtn: {
    width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.background, borderWidth: 1.5, borderColor: COLORS.border,
  },
  optionText: { fontSize: 20 },
  tipCard: { borderRadius: SIZES.borderRadius, padding: SIZES.md },
  tipLabel: { fontSize: 12, fontWeight: '700', marginBottom: 4 },
  tipText: { fontSize: 14, color: COLORS.text, lineHeight: 20 },
  nextTip: { fontSize: 12, fontWeight: '600', marginTop: 8 },
});
