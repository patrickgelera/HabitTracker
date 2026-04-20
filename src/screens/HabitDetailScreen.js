import React, { useMemo } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert,
} from 'react-native';
import { useHabits } from '../context/HabitContext';
import { calculateStreak, getWeeklyProgress, isHabitCompletedToday } from '../utils/habitUtils';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import CategoryLogger from '../components/CategoryLogger';

export default function HabitDetailScreen({ route, navigation }) {
  const { habitId } = route.params;
  const { habits, completions, toggleHabit, deleteHabit } = useHabits();

  const habit = habits.find((h) => h.id === habitId);
  const streak = useMemo(() => calculateStreak(habitId, completions), [habitId, completions]);
  const weeklyProgress = useMemo(() => getWeeklyProgress(habitId, completions), [habitId, completions]);
  const completedToday = isHabitCompletedToday(habitId, completions);

  if (!habit) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.notFound}>Habit not found.</Text>
      </SafeAreaView>
    );
  }

  const handleDelete = () => {
    Alert.alert('Delete Habit', `Delete "${habit.name}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: () => { deleteHabit(habitId); navigation.goBack(); },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Hero */}
        <View style={[styles.hero, { backgroundColor: habit.color + '20' }]}>
          <Text style={styles.heroIcon}>{habit.icon}</Text>
          <Text style={styles.heroName}>{habit.name}</Text>
          <Text style={[styles.heroBadge, { color: habit.color }]}>{habit.category}</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{streak}</Text>
            <Text style={styles.statLabel}>🔥 Streak</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{weeklyProgress.filter((d) => d.completed).length}/7</Text>
            <Text style={styles.statLabel}>📅 This Week</Text>
          </View>
        </View>

        {/* Weekly bar */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Last 7 Days</Text>
          <View style={styles.weekRow}>
            {weeklyProgress.map((day, i) => (
              <View key={i} style={styles.dayCol}>
                <View style={[styles.dayBar, day.completed && { backgroundColor: habit.color }]} />
                <Text style={styles.dayLabel}>{day.date}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Check-in button */}
        <TouchableOpacity
          style={[styles.checkBtn, completedToday && styles.checkBtnDone]}
          onPress={() => toggleHabit(habitId)}
        >
          <Text style={styles.checkBtnText}>
            {completedToday ? '✅ Completed Today' : '⬜ Mark as Done'}
          </Text>
        </TouchableOpacity>

        {/* Category-specific logger */}
        <CategoryLogger habit={habit} />

        <View style={{ height: SIZES.lg }} />

        {/* Actions */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => navigation.navigate('AddHabit', { habit })}
          >
            <Text style={styles.editBtnText}>✏️ Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
            <Text style={styles.deleteBtnText}>🗑 Delete</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SIZES.lg, paddingTop: SIZES.lg, paddingBottom: 60 },
  notFound: { padding: SIZES.lg, color: COLORS.textSecondary },
  hero: { borderRadius: SIZES.borderRadiusLg, padding: SIZES.xl, alignItems: 'center', marginBottom: SIZES.lg },
  heroIcon: { fontSize: 56, marginBottom: SIZES.sm },
  heroName: { fontSize: 24, fontWeight: '800', color: COLORS.text, textAlign: 'center' },
  heroBadge: { fontSize: 13, fontWeight: '600', marginTop: 6, textTransform: 'capitalize' },
  statsRow: { flexDirection: 'row', gap: SIZES.md, marginBottom: SIZES.lg },
  statCard: {
    flex: 1, backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius,
    padding: SIZES.lg, alignItems: 'center', ...SHADOWS.small,
  },
  statNum: { fontSize: 32, fontWeight: '800', color: COLORS.primary },
  statLabel: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
  card: { backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius, padding: SIZES.lg, marginBottom: SIZES.lg, ...SHADOWS.small },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: SIZES.md },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayCol: { alignItems: 'center', flex: 1 },
  dayBar: {
    width: 28, height: 28, borderRadius: 8,
    backgroundColor: COLORS.border, marginBottom: 6,
  },
  dayLabel: { fontSize: 11, color: COLORS.textSecondary },
  checkBtn: {
    backgroundColor: COLORS.primary, borderRadius: SIZES.borderRadius,
    padding: SIZES.lg, alignItems: 'center', marginBottom: SIZES.lg, ...SHADOWS.medium,
  },
  checkBtnDone: { backgroundColor: COLORS.success },
  checkBtnText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  actionsRow: { flexDirection: 'row', gap: SIZES.md },
  editBtn: {
    flex: 1, backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius,
    padding: SIZES.md, alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.border,
  },
  editBtnText: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  deleteBtn: {
    flex: 1, backgroundColor: '#FEF2F2', borderRadius: SIZES.borderRadius,
    padding: SIZES.md, alignItems: 'center', borderWidth: 1.5, borderColor: '#FECACA',
  },
  deleteBtnText: { fontSize: 15, fontWeight: '600', color: COLORS.danger },
});
