import React, { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert,
} from 'react-native';
import { format, subDays } from 'date-fns';
import { storage } from '../utils/storage';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';

function LineChart({ data, color }) {
  if (data.length < 2) return <Text style={{ color: COLORS.textSecondary, textAlign: 'center', padding: SIZES.lg }}>Log at least 2 entries to see chart</Text>;

  const values = data.map((d) => d.weight);
  const min = Math.min(...values) - 2;
  const max = Math.max(...values) + 2;
  const range = max - min || 1;
  const W = 300, H = 100;

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * W;
    const y = H - ((d.weight - min) / range) * H;
    return { x, y, ...d };
  });

  return (
    <View style={{ height: H + 40, paddingHorizontal: 8 }}>
      {/* Y-axis labels */}
      <View style={{ position: 'absolute', left: 0, top: 0, height: H, justifyContent: 'space-between' }}>
        <Text style={styles.axisLabel}>{max.toFixed(1)}</Text>
        <Text style={styles.axisLabel}>{min.toFixed(1)}</Text>
      </View>
      {/* Points and connecting lines */}
      <View style={{ marginLeft: 32, height: H, position: 'relative' }}>
        {points.slice(1).map((pt, i) => {
          const prev = points[i];
          const dx = pt.x - prev.x;
          const dy = pt.y - prev.y;
          const len = Math.sqrt(dx * dx + dy * dy);
          const angle = Math.atan2(dy, dx) * (180 / Math.PI);
          return (
            <View key={i} style={{
              position: 'absolute', left: prev.x, top: prev.y,
              width: len, height: 2, backgroundColor: color,
              transform: [{ rotate: `${angle}deg` }], transformOrigin: 'left center',
            }} />
          );
        })}
        {points.map((pt, i) => (
          <View key={i} style={{
            position: 'absolute', left: pt.x - 5, top: pt.y - 5,
            width: 10, height: 10, borderRadius: 5, backgroundColor: color, borderWidth: 2, borderColor: COLORS.white,
          }} />
        ))}
      </View>
      {/* X labels */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginLeft: 32, marginTop: 8 }}>
        {[points[0], points[Math.floor(points.length / 2)], points[points.length - 1]].map((pt, i) => (
          <Text key={i} style={styles.axisLabel}>{format(new Date(pt.date), 'MMM d')}</Text>
        ))}
      </View>
    </View>
  );
}

export default function WeightTrackerScreen() {
  const [weights, setWeights] = useState([]);
  const [input, setInput] = useState('');
  const [unit, setUnit] = useState('kg');
  const [goalWeight, setGoalWeight] = useState('');
  const [editingGoal, setEditingGoal] = useState(false);

  useEffect(() => { storage.getWeights().then(setWeights); }, []);

  const todayKey = format(new Date(), 'yyyy-MM-dd');
  const todayEntry = weights.find((w) => w.date === todayKey);
  const latest = weights[weights.length - 1];
  const first = weights[0];

  const totalChange = latest && first && latest !== first
    ? (latest.weight - first.weight).toFixed(1)
    : null;

  const handleLog = async () => {
    const val = parseFloat(input);
    if (!val || val < 20 || val > 500) return Alert.alert('Enter a valid weight');
    const entry = { date: todayKey, weight: val, unit };
    const updated = weights.filter((w) => w.date !== todayKey);
    updated.push(entry);
    updated.sort((a, b) => a.date.localeCompare(b.date));
    await storage.saveWeights(updated);
    setWeights(updated);
    setInput('');
  };

  const handleDelete = (date) => {
    Alert.alert('Delete entry?', '', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          const updated = weights.filter((w) => w.date !== date);
          await storage.saveWeights(updated);
          setWeights(updated);
        },
      },
    ]);
  };

  const last14 = weights.slice(-14);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>⚖️ Weight Tracker</Text>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{latest?.weight ?? '—'}</Text>
            <Text style={styles.statLabel}>Current ({unit})</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNum, totalChange && { color: totalChange < 0 ? COLORS.success : COLORS.danger }]}>
              {totalChange ? `${totalChange > 0 ? '+' : ''}${totalChange}` : '—'}
            </Text>
            <Text style={styles.statLabel}>Total Change</Text>
          </View>
          <TouchableOpacity style={styles.statCard} onPress={() => setEditingGoal(true)}>
            <Text style={styles.statNum}>{goalWeight || '—'}</Text>
            <Text style={styles.statLabel}>Goal ({unit}) ✏️</Text>
          </TouchableOpacity>
        </View>

        {/* Goal input */}
        {editingGoal && (
          <View style={styles.goalRow}>
            <TextInput
              style={[styles.input, { flex: 1 }]} placeholder="Goal weight"
              placeholderTextColor={COLORS.textLight} value={goalWeight}
              onChangeText={setGoalWeight} keyboardType="decimal-pad"
            />
            <TouchableOpacity style={styles.logBtn} onPress={() => setEditingGoal(false)}>
              <Text style={styles.logBtnText}>Set</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Chart */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Last 14 Days</Text>
          <LineChart data={last14} color={COLORS.primary} />
        </View>

        {/* Log today */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{todayEntry ? "Update Today's Weight" : "Log Today's Weight"}</Text>
          <View style={styles.logRow}>
            <TouchableOpacity style={[styles.unitBtn, unit === 'kg' && styles.unitBtnActive]} onPress={() => setUnit('kg')}>
              <Text style={[styles.unitText, unit === 'kg' && styles.unitTextActive]}>kg</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.unitBtn, unit === 'lbs' && styles.unitBtnActive]} onPress={() => setUnit('lbs')}>
              <Text style={[styles.unitText, unit === 'lbs' && styles.unitTextActive]}>lbs</Text>
            </TouchableOpacity>
            <TextInput
              style={[styles.input, { flex: 1 }]} placeholder={todayEntry ? String(todayEntry.weight) : '70.5'}
              placeholderTextColor={COLORS.textLight} value={input}
              onChangeText={setInput} keyboardType="decimal-pad"
            />
            <TouchableOpacity style={styles.logBtn} onPress={handleLog}>
              <Text style={styles.logBtnText}>Log</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* History */}
        <Text style={styles.sectionTitle}>History</Text>
        {[...weights].reverse().slice(0, 30).map((entry) => (
          <TouchableOpacity key={entry.date} style={styles.historyRow} onLongPress={() => handleDelete(entry.date)}>
            <Text style={styles.historyDate}>{format(new Date(entry.date), 'EEE, MMM d')}</Text>
            <Text style={styles.historyWeight}>{entry.weight} {entry.unit ?? unit}</Text>
          </TouchableOpacity>
        ))}
        {weights.length === 0 && <Text style={styles.empty}>No entries yet. Log your weight above!</Text>}
        <Text style={styles.hint}>Long press an entry to delete it</Text>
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
  axisLabel: { fontSize: 10, color: COLORS.textLight },
  logRow: { flexDirection: 'row', gap: SIZES.sm, alignItems: 'center' },
  goalRow: { flexDirection: 'row', gap: SIZES.sm, alignItems: 'center', marginBottom: SIZES.md },
  unitBtn: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 8, borderWidth: 1.5, borderColor: COLORS.border },
  unitBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  unitText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  unitTextActive: { color: COLORS.white },
  input: { backgroundColor: COLORS.background, borderRadius: 8, padding: SIZES.sm, fontSize: 15, color: COLORS.text, borderWidth: 1, borderColor: COLORS.border },
  logBtn: { backgroundColor: COLORS.primary, borderRadius: 8, padding: SIZES.sm, paddingHorizontal: SIZES.md },
  logBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: SIZES.sm },
  historyRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius, padding: SIZES.md, marginBottom: SIZES.sm, ...SHADOWS.small },
  historyDate: { fontSize: 14, color: COLORS.text },
  historyWeight: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  empty: { color: COLORS.textSecondary, textAlign: 'center', paddingVertical: SIZES.lg },
  hint: { textAlign: 'center', fontSize: 11, color: COLORS.textLight, marginTop: SIZES.sm },
});
