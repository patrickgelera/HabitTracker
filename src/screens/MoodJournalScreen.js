import React, { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView,
} from 'react-native';
import { format, subDays } from 'date-fns';
import { storage } from '../utils/storage';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';

const MOODS = [
  { emoji: '😞', label: 'Awful', color: '#F44336' },
  { emoji: '😟', label: 'Bad', color: '#FF9800' },
  { emoji: '😐', label: 'Okay', color: '#FFC107' },
  { emoji: '🙂', label: 'Good', color: '#8BC34A' },
  { emoji: '😄', label: 'Great', color: '#4CAF50' },
];

export default function MoodJournalScreen() {
  const [moods, setMoods] = useState([]);
  const [selectedMood, setSelectedMood] = useState(null);
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);

  const todayKey = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    storage.getMoods().then((data) => {
      setMoods(data);
      const todayEntry = data.find((m) => m.date === todayKey);
      if (todayEntry) {
        setSelectedMood(todayEntry.mood);
        setNote(todayEntry.note ?? '');
        setSaved(true);
      }
    });
  }, []);

  const handleSave = async () => {
    if (selectedMood === null) return;
    const entry = { date: todayKey, mood: selectedMood, note };
    const updated = [...moods.filter((m) => m.date !== todayKey), entry]
      .sort((a, b) => a.date.localeCompare(b.date));
    await storage.saveMoods(updated);
    setMoods(updated);
    setSaved(true);
  };

  const last14 = Array.from({ length: 14 }, (_, i) => {
    const date = format(subDays(new Date(), 13 - i), 'yyyy-MM-dd');
    const entry = moods.find((m) => m.date === date);
    return { date, entry };
  });

  const avgMood = moods.length
    ? (moods.reduce((s, m) => s + m.mood, 0) / moods.length).toFixed(1)
    : null;

  const bestStreak = (() => {
    let streak = 0, best = 0;
    [...moods].reverse().forEach((m) => { if (m.mood >= 3) { streak++; best = Math.max(best, streak); } else streak = 0; });
    return best;
  })();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>😊 Mood Journal</Text>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{avgMood ?? '—'}</Text>
            <Text style={styles.statLabel}>Avg Mood</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{moods.length}</Text>
            <Text style={styles.statLabel}>Days Logged</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{bestStreak}</Text>
            <Text style={styles.statLabel}>Good Days 🔥</Text>
          </View>
        </View>

        {/* 14-day heatmap */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Last 14 Days</Text>
          <View style={styles.heatmap}>
            {last14.map(({ date, entry }) => {
              const mood = entry ? MOODS[entry.mood] : null;
              return (
                <View key={date} style={styles.heatCell}>
                  <View style={[styles.heatDot, { backgroundColor: mood ? mood.color : COLORS.border }]} />
                  <Text style={styles.heatLabel}>{format(new Date(date), 'd')}</Text>
                </View>
              );
            })}
          </View>
          {/* Legend */}
          <View style={styles.legend}>
            {MOODS.map((m) => (
              <View key={m.label} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: m.color }]} />
                <Text style={styles.legendText}>{m.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Today's check-in */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            {saved ? "Today's Mood ✅" : "How are you feeling today?"}
          </Text>
          <View style={styles.moodRow}>
            {MOODS.map((m, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.moodBtn, selectedMood === i && { backgroundColor: m.color + '30', borderColor: m.color }]}
                onPress={() => { setSelectedMood(i); setSaved(false); }}
              >
                <Text style={styles.moodEmoji}>{m.emoji}</Text>
                <Text style={[styles.moodLabel, selectedMood === i && { color: m.color }]}>{m.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TextInput
            style={styles.noteInput}
            placeholder="Add a note (optional)..."
            placeholderTextColor={COLORS.textLight}
            value={note}
            onChangeText={(t) => { setNote(t); setSaved(false); }}
            multiline
            numberOfLines={3}
          />

          <TouchableOpacity
            style={[styles.saveBtn, selectedMood === null && styles.saveBtnDisabled]}
            onPress={handleSave}
          >
            <Text style={styles.saveBtnText}>{saved ? '✅ Saved!' : 'Save Mood'}</Text>
          </TouchableOpacity>
        </View>

        {/* Recent journal entries */}
        <Text style={styles.sectionTitle}>Journal</Text>
        {[...moods].reverse().slice(0, 20).map((entry) => {
          const mood = MOODS[entry.mood];
          return (
            <View key={entry.date} style={styles.journalEntry}>
              <Text style={styles.journalEmoji}>{mood.emoji}</Text>
              <View style={styles.journalInfo}>
                <View style={styles.journalHeader}>
                  <Text style={styles.journalDate}>{format(new Date(entry.date), 'EEE, MMM d')}</Text>
                  <View style={[styles.moodBadge, { backgroundColor: mood.color + '25' }]}>
                    <Text style={[styles.moodBadgeText, { color: mood.color }]}>{mood.label}</Text>
                  </View>
                </View>
                {entry.note ? <Text style={styles.journalNote}>{entry.note}</Text> : null}
              </View>
            </View>
          );
        })}
        {moods.length === 0 && <Text style={styles.empty}>Start logging your mood above!</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SIZES.lg, paddingTop: SIZES.lg, paddingBottom: 100 },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.text, marginBottom: SIZES.lg },
  statsRow: { flexDirection: 'row', gap: SIZES.sm, marginBottom: SIZES.lg },
  statCard: { flex: 1, backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius, padding: SIZES.md, alignItems: 'center', ...SHADOWS.small },
  statNum: { fontSize: 22, fontWeight: '800', color: COLORS.primary },
  statLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2, textAlign: 'center' },
  card: { backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius, padding: SIZES.lg, marginBottom: SIZES.lg, ...SHADOWS.small },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: SIZES.md },
  heatmap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  heatCell: { alignItems: 'center', width: 36 },
  heatDot: { width: 28, height: 28, borderRadius: 8 },
  heatLabel: { fontSize: 10, color: COLORS.textLight, marginTop: 2 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: SIZES.sm, marginTop: SIZES.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 11, color: COLORS.textSecondary },
  moodRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SIZES.md },
  moodBtn: { alignItems: 'center', padding: 8, borderRadius: 12, borderWidth: 2, borderColor: 'transparent', flex: 1, marginHorizontal: 2 },
  moodEmoji: { fontSize: 28 },
  moodLabel: { fontSize: 10, fontWeight: '600', color: COLORS.textSecondary, marginTop: 2 },
  noteInput: {
    backgroundColor: COLORS.background, borderRadius: SIZES.borderRadius,
    padding: SIZES.md, fontSize: 14, color: COLORS.text,
    borderWidth: 1, borderColor: COLORS.border, minHeight: 80,
    textAlignVertical: 'top', marginBottom: SIZES.md,
  },
  saveBtn: { backgroundColor: COLORS.primary, borderRadius: SIZES.borderRadius, padding: SIZES.md, alignItems: 'center', ...SHADOWS.medium },
  saveBtnDisabled: { backgroundColor: COLORS.border },
  saveBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: SIZES.md },
  journalEntry: { flexDirection: 'row', gap: SIZES.md, backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius, padding: SIZES.md, marginBottom: SIZES.sm, ...SHADOWS.small },
  journalEmoji: { fontSize: 28 },
  journalInfo: { flex: 1 },
  journalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  journalDate: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  moodBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  moodBadgeText: { fontSize: 11, fontWeight: '700' },
  journalNote: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, lineHeight: 18 },
  empty: { textAlign: 'center', color: COLORS.textSecondary, paddingVertical: SIZES.lg },
});
