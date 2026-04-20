import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useHabits } from '../context/HabitContext';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';

export default function HabitCard({ habit, completed, streak, onPress, navigation }) {
  const { toggleHabit, deleteHabit } = useHabits();

  const handleMenu = () => {
    Alert.alert(habit.name, 'What would you like to do?', [
      {
        text: '✏️ Edit',
        onPress: () => navigation?.navigate('AddHabit', { habit }),
      },
      {
        text: '🗑 Delete',
        style: 'destructive',
        onPress: () =>
          Alert.alert('Delete Habit', `Delete "${habit.name}"? This cannot be undone.`, [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => deleteHabit(habit.id) },
          ]),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <TouchableOpacity style={[styles.card, completed && styles.cardDone]} onPress={onPress} activeOpacity={0.8}>
      <View style={[styles.iconBox, { backgroundColor: habit.color + '20' }]}>
        <Text style={styles.icon}>{habit.icon}</Text>
      </View>

      <View style={styles.info}>
        <Text style={[styles.name, completed && styles.nameDone]}>{habit.name}</Text>
        {streak > 0 && <Text style={styles.streak}>🔥 {streak} day streak</Text>}
      </View>

      <TouchableOpacity
        style={[styles.checkCircle, completed && { backgroundColor: habit.color, borderColor: habit.color }]}
        onPress={(e) => { e.stopPropagation(); toggleHabit(habit.id); }}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        {completed && <Text style={styles.checkMark}>✓</Text>}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.menuBtn}
        onPress={(e) => { e.stopPropagation(); handleMenu(); }}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={styles.menuDots}>⋮</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card,
    borderRadius: SIZES.borderRadius, padding: SIZES.md, marginBottom: SIZES.sm,
    gap: SIZES.sm, ...SHADOWS.small,
  },
  cardDone: { opacity: 0.75 },
  iconBox: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 24 },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  nameDone: { textDecorationLine: 'line-through', color: COLORS.textSecondary },
  streak: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  checkCircle: {
    width: 28, height: 28, borderRadius: 14, borderWidth: 2,
    borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center',
  },
  checkMark: { color: COLORS.white, fontSize: 14, fontWeight: '700' },
  menuBtn: { paddingHorizontal: 4 },
  menuDots: { fontSize: 20, color: COLORS.textSecondary, fontWeight: '700' },
});
