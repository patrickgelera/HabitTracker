import React, { useState, useEffect, useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Alert, TextInput,
} from 'react-native';
import { format } from 'date-fns';
import { storage } from '../utils/storage';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';

export default function ActiveWorkoutScreen({ route, navigation }) {
  const { program, dayIndex = 0, custom = false } = route.params ?? {};
  const day = program?.days?.[dayIndex];

  const [sets, setSets] = useState({});
  const [activeExIdx, setActiveExIdx] = useState(0);
  const [restTimer, setRestTimer] = useState(0);
  const [restRunning, setRestRunning] = useState(false);
  const [customExercises, setCustomExercises] = useState([]);
  const [newExName, setNewExName] = useState('');
  const [newExSets, setNewExSets] = useState('3');
  const [newExReps, setNewExReps] = useState('10');
  const [finished, setFinished] = useState(false);
  const timerRef = useRef(null);

  const exercises = custom ? customExercises : (day?.exercises ?? []);

  useEffect(() => {
    if (restRunning && restTimer > 0) {
      timerRef.current = setTimeout(() => setRestTimer((t) => t - 1), 1000);
    } else if (restRunning && restTimer === 0) {
      setRestRunning(false);
    }
    return () => clearTimeout(timerRef.current);
  }, [restRunning, restTimer]);

  const toggleSet = (exIdx, setIdx) => {
    const key = `${exIdx}-${setIdx}`;
    setSets((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isSetDone = (exIdx, setIdx) => !!sets[`${exIdx}-${setIdx}`];

  const allSetsForEx = (ex, exIdx) =>
    Array.from({ length: ex.sets }, (_, i) => isSetDone(exIdx, i)).every(Boolean);

  const startRest = (seconds) => {
    setRestTimer(seconds);
    setRestRunning(true);
  };

  const handleFinish = async () => {
    const log = {
      date: format(new Date(), 'yyyy-MM-dd'),
      programId: program?.id ?? 'custom',
      programName: program?.name ?? 'Custom Workout',
      dayLabel: day?.dayLabel ?? 'Custom',
      exercises: exercises.map((ex, i) => ({
        name: ex.name,
        sets: Array.from({ length: ex.sets }, (_, s) => isSetDone(i, s)),
      })),
      completedAt: new Date().toISOString(),
    };
    const existing = await storage.getWorkoutLogs();
    await storage.saveWorkoutLogs([log, ...existing]);
    setFinished(true);
  };

  const addCustomExercise = () => {
    if (!newExName.trim()) return;
    setCustomExercises([...customExercises, { name: newExName.trim(), sets: Number(newExSets) || 3, reps: Number(newExReps) || 10 }]);
    setNewExName('');
  };

  if (finished) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.finishedContainer}>
          <Text style={styles.finishedEmoji}>🏆</Text>
          <Text style={styles.finishedTitle}>Workout Complete!</Text>
          <Text style={styles.finishedSub}>Great job! Your workout has been logged.</Text>
          <TouchableOpacity style={styles.doneBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.doneBtnText}>Back to Programs</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Rest timer banner */}
      {restRunning && (
        <View style={styles.restBanner}>
          <Text style={styles.restText}>Rest: {restTimer}s</Text>
          <TouchableOpacity onPress={() => setRestRunning(false)}>
            <Text style={styles.restSkip}>Skip</Text>
          </TouchableOpacity>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{custom ? 'Custom Workout' : `${program?.name} — ${day?.dayLabel}`}</Text>

        {/* Custom exercise builder */}
        {custom && (
          <View style={styles.builderCard}>
            <Text style={styles.builderTitle}>Add Exercise</Text>
            <TextInput style={styles.input} placeholder="Exercise name" placeholderTextColor={COLORS.textLight} value={newExName} onChangeText={setNewExName} />
            <View style={styles.builderRow}>
              <View style={styles.builderField}>
                <Text style={styles.builderLabel}>Sets</Text>
                <TextInput style={styles.smallInput} keyboardType="number-pad" value={newExSets} onChangeText={setNewExSets} />
              </View>
              <View style={styles.builderField}>
                <Text style={styles.builderLabel}>Reps</Text>
                <TextInput style={styles.smallInput} keyboardType="number-pad" value={newExReps} onChangeText={setNewExReps} />
              </View>
              <TouchableOpacity style={styles.addBtn} onPress={addCustomExercise}>
                <Text style={styles.addBtnText}>+ Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Exercises */}
        {exercises.map((ex, exIdx) => {
          const done = allSetsForEx(ex, exIdx);
          return (
            <View key={exIdx} style={[styles.exCard, done && styles.exCardDone]}>
              <View style={styles.exHeader}>
                <Text style={styles.exName}>{done ? '✅ ' : ''}{ex.name}</Text>
                <Text style={styles.exMeta}>
                  {ex.duration ? `${ex.sets} × ${ex.duration}s` : `${ex.sets} × ${ex.reps} reps`}
                </Text>
              </View>

              {/* Set checkboxes */}
              <View style={styles.setsRow}>
                {Array.from({ length: ex.sets }, (_, setIdx) => (
                  <TouchableOpacity
                    key={setIdx}
                    style={[styles.setBtn, isSetDone(exIdx, setIdx) && styles.setBtnDone]}
                    onPress={() => {
                      toggleSet(exIdx, setIdx);
                      if (!isSetDone(exIdx, setIdx) && ex.rest) startRest(ex.rest);
                    }}
                  >
                    <Text style={[styles.setBtnText, isSetDone(exIdx, setIdx) && styles.setBtnTextDone]}>
                      {isSetDone(exIdx, setIdx) ? '✓' : setIdx + 1}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {ex.rest && (
                <TouchableOpacity style={styles.restBtn} onPress={() => startRest(ex.rest)}>
                  <Text style={styles.restBtnText}>⏱ Rest {ex.rest}s</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}

        {exercises.length > 0 && (
          <TouchableOpacity style={styles.finishBtn} onPress={handleFinish}>
            <Text style={styles.finishBtnText}>🏁 Finish Workout</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SIZES.lg, paddingTop: SIZES.lg, paddingBottom: 100 },
  restBanner: {
    backgroundColor: COLORS.primary, flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', padding: SIZES.md, paddingHorizontal: SIZES.lg,
  },
  restText: { color: COLORS.white, fontWeight: '800', fontSize: 18 },
  restSkip: { color: 'rgba(255,255,255,0.8)', fontWeight: '600' },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text, marginBottom: SIZES.lg },
  builderCard: { backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius, padding: SIZES.md, marginBottom: SIZES.lg, ...SHADOWS.small },
  builderTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: SIZES.sm },
  input: { backgroundColor: COLORS.background, borderRadius: SIZES.borderRadius, padding: SIZES.sm, fontSize: 14, color: COLORS.text, borderWidth: 1, borderColor: COLORS.border, marginBottom: SIZES.sm },
  builderRow: { flexDirection: 'row', alignItems: 'flex-end', gap: SIZES.sm },
  builderField: { flex: 1 },
  builderLabel: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 4 },
  smallInput: { backgroundColor: COLORS.background, borderRadius: 8, padding: SIZES.sm, fontSize: 14, color: COLORS.text, borderWidth: 1, borderColor: COLORS.border, textAlign: 'center' },
  addBtn: { backgroundColor: COLORS.primary, borderRadius: 8, padding: SIZES.sm, paddingHorizontal: SIZES.md },
  addBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  exCard: { backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius, padding: SIZES.md, marginBottom: SIZES.md, ...SHADOWS.small },
  exCardDone: { opacity: 0.6 },
  exHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SIZES.md },
  exName: { fontSize: 15, fontWeight: '700', color: COLORS.text, flex: 1 },
  exMeta: { fontSize: 13, color: COLORS.textSecondary },
  setsRow: { flexDirection: 'row', gap: SIZES.sm, flexWrap: 'wrap' },
  setBtn: { width: 44, height: 44, borderRadius: 12, borderWidth: 2, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  setBtnDone: { backgroundColor: COLORS.success, borderColor: COLORS.success },
  setBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.textSecondary },
  setBtnTextDone: { color: COLORS.white },
  restBtn: { marginTop: SIZES.sm, padding: 6, alignItems: 'center' },
  restBtnText: { fontSize: 12, color: COLORS.textSecondary },
  finishBtn: { backgroundColor: COLORS.primary, borderRadius: SIZES.borderRadius, padding: SIZES.lg, alignItems: 'center', marginTop: SIZES.md, ...SHADOWS.medium },
  finishBtnText: { color: COLORS.white, fontWeight: '800', fontSize: 16 },
  finishedContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SIZES.xl },
  finishedEmoji: { fontSize: 72, marginBottom: SIZES.lg },
  finishedTitle: { fontSize: 32, fontWeight: '900', color: COLORS.text },
  finishedSub: { fontSize: 15, color: COLORS.textSecondary, marginTop: SIZES.sm, textAlign: 'center' },
  doneBtn: { marginTop: SIZES.xl, backgroundColor: COLORS.primary, borderRadius: SIZES.borderRadius, padding: SIZES.md, paddingHorizontal: SIZES.xl, ...SHADOWS.medium },
  doneBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
});
