import React, { useMemo } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, } from 'react-native';
import { format } from 'date-fns';
import { useHabits } from '../context/HabitContext';
import { isHabitDueToday, isHabitCompletedToday, getTodayCompletionRate, calculateStreak } from '../utils/habitUtils';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import HabitCard from '../components/HabitCard';
import ProgressRing from '../components/ProgressRing';

export default function DashboardScreen({ navigation }) {
  const { habits, completions, userProfile, isPremium } = useHabits();

  const todayHabits = useMemo(() => habits.filter(isHabitDueToday), [habits]);
  const completionRate = useMemo(() => getTodayCompletionRate(habits, completions), [habits, completions]);
  const completedCount = useMemo(
    () => todayHabits.filter((h) => isHabitCompletedToday(h.id, completions)).length,
    [todayHabits, completions]
  );

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting()},</Text>
            <Text style={styles.name}>{userProfile?.name ?? 'Friend'} 👋</Text>
            <Text style={styles.date}>{format(new Date(), 'EEEE, MMM d')}</Text>
          </View>
          <ProgressRing progress={completionRate} size={72} />
        </View>

        {/* Summary card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{completedCount}</Text>
            <Text style={styles.summaryLabel}>Done</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{todayHabits.length - completedCount}</Text>
            <Text style={styles.summaryLabel}>Remaining</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{completionRate}%</Text>
            <Text style={styles.summaryLabel}>Complete</Text>
          </View>
        </View>

        {/* Habits list */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today's Habits</Text>
          <TouchableOpacity onPress={() => navigation.navigate('AddHabit')}>
            <Text style={styles.addBtn}>+ Add</Text>
          </TouchableOpacity>
        </View>

        {todayHabits.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🌱</Text>
            <Text style={styles.emptyText}>No habits yet!</Text>
            <Text style={styles.emptySubtext}>Tap "+ Add" to create your first habit.</Text>
          </View>
        ) : (
          todayHabits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              completed={isHabitCompletedToday(habit.id, completions)}
              streak={calculateStreak(habit.id, completions)}
              onPress={() => navigation.navigate('HabitDetail', { habitId: habit.id })}
              navigation={navigation}
            />
          ))
        )}

        {!isPremium && (
          <TouchableOpacity style={styles.premiumBanner} onPress={() => navigation.navigate('Paywall')}>
            <Text style={styles.premiumText}>⭐ Upgrade to Premium — Unlock unlimited habits & no ads</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SIZES.lg, paddingTop: SIZES.lg, paddingBottom: 100 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: SIZES.lg },
  greeting: { fontSize: 14, color: COLORS.textSecondary },
  name: { fontSize: 26, fontWeight: '800', color: COLORS.text },
  date: { fontSize: 13, color: COLORS.textLight, marginTop: 2 },
  summaryCard: {
    flexDirection: 'row', backgroundColor: COLORS.card, borderRadius: SIZES.borderRadiusLg,
    padding: SIZES.lg, marginBottom: SIZES.lg, justifyContent: 'space-around',
    alignItems: 'center', ...SHADOWS.small,
  },
  summaryItem: { alignItems: 'center' },
  summaryNumber: { fontSize: 28, fontWeight: '800', color: COLORS.primary },
  summaryLabel: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  divider: { width: 1, height: 40, backgroundColor: COLORS.border },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SIZES.md },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  addBtn: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  emptyState: { alignItems: 'center', paddingVertical: SIZES.xxl },
  emptyEmoji: { fontSize: 48, marginBottom: SIZES.md },
  emptyText: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  emptySubtext: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },
  premiumBanner: {
    marginTop: SIZES.lg, backgroundColor: COLORS.primary, borderRadius: SIZES.borderRadius,
    padding: SIZES.md, alignItems: 'center', ...SHADOWS.medium,
  },
  premiumText: { color: COLORS.white, fontWeight: '600', fontSize: 13, textAlign: 'center' },
});
