import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context';
import { format, subDays } from 'date-fns';
import { useHabits } from '../context/HabitContext';
import { calculateStreak } from '../utils/habitUtils';
import { storage } from '../utils/storage';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';

export default function InsightsScreen({ navigation }) {
  const { habits, completions } = useHabits();
  const [latestWeight, setLatestWeight] = useState(null);
  const [todayMood, setTodayMood] = useState(null);

  useEffect(() => {
    storage.getWeights().then((w) => { if (w.length) setLatestWeight(w[w.length - 1]); });
    const key = format(new Date(), 'yyyy-MM-dd');
    storage.getMoods().then((m) => { const t = m.find((e) => e.date === key); if (t) setTodayMood(t.mood); });
  }, []);

  const last7Days = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    const key = format(date, 'yyyy-MM-dd');
    const done = completions[key]?.length ?? 0;
    const total = habits.length;
    return { label: format(date, 'EEE'), done, total, pct: total > 0 ? done / total : 0 };
  }), [habits, completions]);

  const topStreaks = useMemo(() =>
    habits.map((h) => ({ ...h, streak: calculateStreak(h.id, completions) }))
      .sort((a, b) => b.streak - a.streak).slice(0, 5),
    [habits, completions]);

  const overallStreak = useMemo(() => {
    let streak = 0, date = new Date();
    while (true) {
      const key = format(date, 'yyyy-MM-dd');
      if ((completions[key]?.length ?? 0) > 0) { streak++; date = subDays(date, 1); } else break;
    }
    return streak;
  }, [completions]);

  const MOOD_EMOJIS = ['😞', '😟', '😐', '🙂', '😄'];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Insights</Text>

        {/* Quick stats */}
        <View style={styles.quickRow}>
          <View style={[styles.quickCard, { backgroundColor: COLORS.primary + '15' }]}>
            <Text style={styles.quickEmoji}>🔥</Text>
            <Text style={[styles.quickNum, { color: COLORS.primary }]}>{overallStreak}</Text>
            <Text style={styles.quickLabel}>Day Streak</Text>
          </View>
          <TouchableOpacity style={[styles.quickCard, { backgroundColor: '#607D8B15' }]} onPress={() => navigation.navigate('WeightTracker')}>
            <Text style={styles.quickEmoji}>⚖️</Text>
            <Text style={[styles.quickNum, { color: '#607D8B' }]}>{latestWeight?.weight ?? '—'}</Text>
            <Text style={styles.quickLabel}>Weight ({latestWeight?.unit ?? 'kg'})</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.quickCard, { backgroundColor: '#E91E6315' }]} onPress={() => navigation.navigate('MoodJournal')}>
            <Text style={styles.quickEmoji}>{todayMood !== null ? MOOD_EMOJIS[todayMood] : '😶'}</Text>
            <Text style={[styles.quickNum, { color: '#E91E63', fontSize: 16 }]}>{todayMood !== null ? 'Logged' : 'Log now'}</Text>
            <Text style={styles.quickLabel}>Today's Mood</Text>
          </TouchableOpacity>
        </View>

        {/* 7-day bar chart */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Habit Completion — Last 7 Days</Text>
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

        {/* Top streaks */}
        <Text style={styles.sectionTitle}>Top Habit Streaks</Text>
        {topStreaks.length === 0
          ? <Text style={styles.empty}>Complete habits to see streaks!</Text>
          : topStreaks.map((habit) => (
            <TouchableOpacity key={habit.id} style={styles.habitRow} onPress={() => navigation.navigate('HabitDetail', { habitId: habit.id })}>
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
        }

        {/* Shortcuts */}
        <Text style={styles.sectionTitle}>Track More</Text>
        <View style={styles.shortcutRow}>
          <TouchableOpacity style={styles.shortcut} onPress={() => navigation.navigate('WeightTracker')}>
            <Text style={styles.shortcutIcon}>⚖️</Text>
            <Text style={styles.shortcutText}>Weight Tracker</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.shortcut} onPress={() => navigation.navigate('MoodJournal')}>
            <Text style={styles.shortcutIcon}>😊</Text>
            <Text style={styles.shortcutText}>Mood Journal</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SIZES.lg, paddingTop: SIZES.lg, paddingBottom: 100 },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.text, marginBottom: SIZES.lg },
  quickRow: { flexDirection: 'row', gap: SIZES.sm, marginBottom: SIZES.lg },
  quickCard: { flex: 1, borderRadius: SIZES.borderRadius, padding: SIZES.md, alignItems: 'center' },
  quickEmoji: { fontSize: 24, marginBottom: 4 },
  quickNum: { fontSize: 20, fontWeight: '800' },
  quickLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2, textAlign: 'center' },
  card: { backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius, padding: SIZES.lg, marginBottom: SIZES.lg, ...SHADOWS.small },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: SIZES.md },
  barChart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 120 },
  barCol: { flex: 1, alignItems: 'center' },
  barCount: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 4 },
  barBg: { width: 28, height: 80, backgroundColor: COLORS.background, borderRadius: 6, overflow: 'hidden', justifyContent: 'flex-end' },
  barFill: { width: '100%', borderRadius: 6 },
  barLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: 4 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: SIZES.md },
  empty: { color: COLORS.textSecondary, textAlign: 'center', paddingVertical: SIZES.lg },
  habitRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius, padding: SIZES.md, marginBottom: SIZES.sm, gap: SIZES.sm, ...SHADOWS.small },
  habitIcon: { fontSize: 24 },
  habitName: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: 6 },
  streakBar: { height: 6, backgroundColor: COLORS.background, borderRadius: 3, overflow: 'hidden' },
  streakFill: { height: '100%', borderRadius: 3 },
  habitStreak: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  shortcutRow: { flexDirection: 'row', gap: SIZES.md },
  shortcut: { flex: 1, backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius, padding: SIZES.lg, alignItems: 'center', ...SHADOWS.small },
  shortcutIcon: { fontSize: 32, marginBottom: SIZES.sm },
  shortcutText: { fontSize: 13, fontWeight: '600', color: COLORS.text, textAlign: 'center' },
});
