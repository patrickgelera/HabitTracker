import React, { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Alert,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { WORKOUT_PROGRAMS, DIFFICULTY_COLORS } from '../constants/workouts';
import { storage } from '../utils/storage';
import { scheduleWorkoutReminder, cancelWorkoutReminders } from '../utils/notifications';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import { DAYS } from '../constants/habits';

export default function WorkoutPlansScreen({ navigation }) {
  const [activeProgram, setActiveProgram] = useState(null);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [reminderTime, setReminderTime] = useState(() => { const d = new Date(); d.setHours(7, 0, 0, 0); return d; });

  useEffect(() => {
    storage.getActiveProgram().then(setActiveProgram);
  }, []);

  const handleStart = (program) => {
    Alert.alert(
      `Start "${program.name}"?`,
      `${program.daysPerWeek} days/week for ${program.weeks} weeks.\n\nSet a reminder time for your workout days?`,
      [
        { text: 'No reminder', onPress: () => confirmStart(program, null) },
        { text: 'Set reminder', onPress: () => { setShowTimePicker(true); } },
      ]
    );
    // store selected program temporarily
    setActiveProgram({ ...program, pendingStart: true });
  };

  const confirmStart = async (program, time) => {
    let reminderIds = [];
    if (time) {
      const h = String(time.getHours()).padStart(2, '0');
      const m = String(time.getMinutes()).padStart(2, '0');
      reminderIds = await scheduleWorkoutReminder(program.name, `${h}:${m}`, program.scheduledDays);
    }
    const active = {
      ...program,
      startedAt: new Date().toISOString(),
      currentDayIndex: 0,
      reminderTime: time ? `${String(time.getHours()).padStart(2, '0')}:${String(time.getMinutes()).padStart(2, '0')}` : null,
      reminderIds,
      pendingStart: false,
    };
    await storage.saveActiveProgram(active);
    setActiveProgram(active);
  };

  const handleStop = () => {
    Alert.alert('Stop Program', 'Are you sure you want to end this program?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Stop', style: 'destructive', onPress: async () => {
          if (activeProgram?.reminderIds?.length) await cancelWorkoutReminders(activeProgram.reminderIds);
          await storage.saveActiveProgram(null);
          setActiveProgram(null);
        },
      },
    ]);
  };

  const todayDayIndex = () => {
    if (!activeProgram) return -1;
    const daysSinceStart = Math.floor((Date.now() - new Date(activeProgram.startedAt)) / 86400000);
    return daysSinceStart % activeProgram.days.length;
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Workout Plans</Text>

        {/* Active program banner */}
        {activeProgram && !activeProgram.pendingStart && (
          <View style={[styles.activeBanner, { backgroundColor: activeProgram.color + '20', borderColor: activeProgram.color }]}>
            <Text style={styles.activeLabel}>ACTIVE PROGRAM</Text>
            <Text style={styles.activeName}>{activeProgram.icon} {activeProgram.name}</Text>
            <Text style={styles.activeDay}>Today: {activeProgram.days[todayDayIndex()]?.dayLabel}</Text>
            <View style={styles.activeBtns}>
              <TouchableOpacity
                style={[styles.workoutBtn, { backgroundColor: activeProgram.color }]}
                onPress={() => navigation.navigate('ActiveWorkout', { program: activeProgram, dayIndex: todayDayIndex() })}
              >
                <Text style={styles.workoutBtnText}>Start Today's Workout</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.stopBtn} onPress={handleStop}>
                <Text style={styles.stopBtnText}>Stop Program</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Programs list */}
        <Text style={styles.sectionTitle}>
          {activeProgram ? 'Other Programs' : 'Choose a Program'}
        </Text>

        {WORKOUT_PROGRAMS.filter((p) => !activeProgram || p.id !== activeProgram.id).map((program) => (
          <TouchableOpacity
            key={program.id}
            style={styles.card}
            onPress={() => navigation.navigate('ProgramDetail', { program })}
            activeOpacity={0.8}
          >
            <View style={[styles.cardIcon, { backgroundColor: program.color + '20' }]}>
              <Text style={styles.cardIconText}>{program.icon}</Text>
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.cardName}>{program.name}</Text>
              <Text style={styles.cardDesc} numberOfLines={2}>{program.description}</Text>
              <View style={styles.cardMeta}>
                <View style={[styles.badge, { backgroundColor: DIFFICULTY_COLORS[program.level] + '20' }]}>
                  <Text style={[styles.badgeText, { color: DIFFICULTY_COLORS[program.level] }]}>{program.level}</Text>
                </View>
                <Text style={styles.metaText}>{program.daysPerWeek}x/week · {program.weeks} weeks</Text>
              </View>
            </View>
            <TouchableOpacity
              style={[styles.startBtn, { backgroundColor: program.color }]}
              onPress={() => handleStart(program)}
            >
              <Text style={styles.startBtnText}>Start</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        ))}

        {/* Custom program */}
        <TouchableOpacity style={styles.customCard} onPress={() => navigation.navigate('ActiveWorkout', { custom: true })}>
          <Text style={styles.customIcon}>✏️</Text>
          <Text style={styles.customText}>Build Custom Workout</Text>
        </TouchableOpacity>
      </ScrollView>

      {showTimePicker && (
        <DateTimePicker
          value={reminderTime}
          mode="time"
          display="default"
          onChange={(e, date) => {
            setShowTimePicker(false);
            if (date) {
              setReminderTime(date);
              const pending = activeProgram;
              if (pending) confirmStart(pending, date);
            }
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SIZES.lg, paddingTop: SIZES.lg, paddingBottom: 100 },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.text, marginBottom: SIZES.lg },
  activeBanner: {
    borderRadius: SIZES.borderRadiusLg, padding: SIZES.lg,
    borderWidth: 2, marginBottom: SIZES.lg,
  },
  activeLabel: { fontSize: 11, fontWeight: '800', color: COLORS.textSecondary, letterSpacing: 1 },
  activeName: { fontSize: 22, fontWeight: '800', color: COLORS.text, marginTop: 4 },
  activeDay: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4, marginBottom: SIZES.md },
  activeBtns: { gap: SIZES.sm },
  workoutBtn: { borderRadius: SIZES.borderRadius, padding: SIZES.md, alignItems: 'center', ...SHADOWS.medium },
  workoutBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
  stopBtn: { borderRadius: SIZES.borderRadius, padding: SIZES.sm, alignItems: 'center', borderWidth: 1, borderColor: COLORS.danger },
  stopBtnText: { color: COLORS.danger, fontWeight: '600', fontSize: 13 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: SIZES.md },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card,
    borderRadius: SIZES.borderRadius, padding: SIZES.md, marginBottom: SIZES.md,
    gap: SIZES.md, ...SHADOWS.small,
  },
  cardIcon: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  cardIconText: { fontSize: 28 },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  cardDesc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2, lineHeight: 16 },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm, marginTop: 6 },
  badge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  metaText: { fontSize: 12, color: COLORS.textSecondary },
  startBtn: { borderRadius: SIZES.borderRadius, paddingVertical: 8, paddingHorizontal: 14 },
  startBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  customCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: SIZES.sm, backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius,
    padding: SIZES.lg, borderWidth: 2, borderColor: COLORS.border, borderStyle: 'dashed',
  },
  customIcon: { fontSize: 24 },
  customText: { fontSize: 15, fontWeight: '600', color: COLORS.textSecondary },
});
