import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format, subDays } from 'date-fns';
import { useHabits } from '../context/HabitContext';
import { calculateStreak, isHabitCompletedToday } from '../utils/habitUtils';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';

export default function ProgressScreen({ navigation }) {
  const { habits, completions, isPremium } = useHabits();

  const last7Days = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      const key = format(date, 'yyyy-MM-dd');
      const done = completions[key]?.length ?? 0;
      const total = habits.length;
      return { label: format(date, 'EEE'), done, total, pct: total > 0 ? done / total : 0 };
    });
  }, [habits, completions]);

  const topStreaks = useMemo(() => {
    return habits
      .map((h) => ({ ...h, streak: calculateStreak(h.id, completions) }))
      .sort((a, b) => b.streak - a.streak)
      .slice(0, 5);
  }, [habits, completions]);

  const overallStreak = useMemo(() => {
    let streak = 0;
    let date = new Date();
    while (true) {
      const key = format(date, 'yyyy-MM-dd');
      const completedCount = completions[key]?.length ?? 0;
      if (completedCount > 0) {
        streak++;
        date = subDays(date, 1);
      } else break;
    }
    return streak;
  }, [completions]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Progress</Text>

        {/* Overall streak */}
        <View style={styles.streakCard}>
          <Text style={styles.streakEmoji}>🔥</Text>
          <Text style={styles.streakNum}>{overallStreak}</Text>
          <Text style={styles.streakLabel}>Day Streak</Text>
        </View>

        {/* 7-day bar chart */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Last 7 Days</Text>
          <View style={styles.barChart}>
            {last7Days.map((day, i) => (
              <View key={i} style={styles.barCol}>
                <Text style={styles.barCount}>{day.done}</Text>
                <View style={styles.barBg}>
                  <View style={[styles.barFill, { height: `${Math.max(day.pct * 100, 4)}%`, backgroundColor: COLORS.primary }]} />
                </View>
                <Text style={styles.barLabel}>{day.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Top habits by streak */}
        <Text style={styles.sectionTitle}>Top Habits by Streak</Text>
        {topStreaks.length === 0 ? (
          <Text style={styles.empty}>Complete habits to see streaks here!</Text>
        ) : (
          topStreaks.map((habit) => (
            <TouchableOpacity
              key={habit.id}
              style={styles.habitRow}
              onPress={() => navigation.navigate('HabitDetail', { habitId: habit.id })}
            >
              <Text style={styles.habitIcon}>{habit.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.habitName}>{habit.name}</Text>
                <View style={styles.streakBar}>
                  <View style={[styles.streakFill, { width: `${Math.min(habit.streak * 5, 100)}%`, backgroundColor: habit.color }]} />
                </View>
              </View>
              <Text style={styles.habitStreak}>🔥 {habit.streak}</Text>
            </TouchableOpacity>
          ))
        )}

        {!isPremium && (
          <TouchableOpacity style={styles.premiumBanner} onPress={() => navigation.navigate('Paywall')}>
            <Text style={styles.premiumText}>⭐ Unlock advanced analytics with Premium</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SIZES.lg, paddingTop: SIZES.lg, paddingBottom: 100 },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.text, marginBottom: SIZES.lg },
  streakCard: {
    backgroundColor: COLORS.primary, borderRadius: SIZES.borderRadiusLg,
    padding: SIZES.xl, alignItems: 'center', marginBottom: SIZES.lg, ...SHADOWS.medium,
  },
  streakEmoji: { fontSize: 48 },
  streakNum: { fontSize: 64, fontWeight: '900', color: COLORS.white },
  streakLabel: { fontSize: 16, color: 'rgba(255,255,255,0.8)', fontWeight: '600' },
  card: { backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius, padding: SIZES.lg, marginBottom: SIZES.lg, ...SHADOWS.small },
  cardTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: SIZES.md },
  barChart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 120 },
  barCol: { flex: 1, alignItems: 'center' },
  barCount: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 4 },
  barBg: { width: 28, height: 80, backgroundColor: COLORS.background, borderRadius: 6, overflow: 'hidden', justifyContent: 'flex-end' },
  barFill: { width: '100%', borderRadius: 6 },
  barLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: 4 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: SIZES.md },
  empty: { color: COLORS.textSecondary, textAlign: 'center', paddingVertical: SIZES.lg },
  habitRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card,
    borderRadius: SIZES.borderRadius, padding: SIZES.md, marginBottom: SIZES.sm,
    gap: SIZES.sm, ...SHADOWS.small,
  },
  habitIcon: { fontSize: 24 },
  habitName: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: 6 },
  streakBar: { height: 6, backgroundColor: COLORS.background, borderRadius: 3, overflow: 'hidden' },
  streakFill: { height: '100%', borderRadius: 3 },
  habitStreak: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  premiumBanner: {
    marginTop: SIZES.lg, backgroundColor: COLORS.primary, borderRadius: SIZES.borderRadius,
    padding: SIZES.md, alignItems: 'center', ...SHADOWS.medium,
  },
  premiumText: { color: COLORS.white, fontWeight: '600', fontSize: 13 },
});
