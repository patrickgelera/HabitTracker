import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, Switch, Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useHabits } from '../context/HabitContext';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import { HABIT_CATEGORIES, FREQUENCIES, DAYS, FREE_HABIT_LIMIT } from '../constants/habits';

function timeToDate(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
}

function dateToTime(date) {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

function formatTime(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, '0')} ${ampm}`;
}

export default function AddHabitScreen({ navigation, route }) {
  const { habits, addHabit, updateHabit, isPremium } = useHabits();
  const editingHabit = route?.params?.habit;

  const [name, setName] = useState(editingHabit?.name ?? '');
  const [category, setCategory] = useState(editingHabit?.category ?? 'health');
  const [frequency, setFrequency] = useState(editingHabit?.frequency ?? 'daily');
  const [customDays, setCustomDays] = useState(editingHabit?.customDays ?? []);
  const [reminderEnabled, setReminderEnabled] = useState(!!editingHabit?.reminderTime);
  const [reminderTime, setReminderTime] = useState(
    editingHabit?.reminderTime ? timeToDate(editingHabit.reminderTime) : (() => { const d = new Date(); d.setHours(8, 0, 0, 0); return d; })()
  );
  const [showTimePicker, setShowTimePicker] = useState(false);

  const selectedCategory = HABIT_CATEGORIES.find((c) => c.id === category);

  const toggleDay = (dayId) =>
    setCustomDays((prev) => prev.includes(dayId) ? prev.filter((d) => d !== dayId) : [...prev, dayId]);

  const handleTimeChange = (event, selected) => {
    if (Platform.OS === 'android') setShowTimePicker(false);
    if (selected) setReminderTime(selected);
  };

  const handleSave = () => {
    if (!name.trim()) return Alert.alert('Missing name', 'Please enter a habit name.');

    if (false && !editingHabit && !isPremium && habits.length >= FREE_HABIT_LIMIT) {
      return Alert.alert(
        'Free limit reached',
        `Free users can have up to ${FREE_HABIT_LIMIT} habits. Upgrade to Premium for unlimited habits!`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Upgrade', onPress: () => navigation.navigate('Paywall') },
        ]
      );
    }

    const habitData = {
      name: name.trim(),
      category,
      frequency,
      customDays: frequency === 'custom' ? customDays : [],
      reminderTime: reminderEnabled ? dateToTime(reminderTime) : null,
      color: selectedCategory.color,
      icon: selectedCategory.icon,
    };

    if (editingHabit) {
      updateHabit({ ...editingHabit, ...habitData });
    } else {
      addHabit(habitData);
    }

    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{editingHabit ? 'Edit Habit' : 'New Habit'}</Text>

        {/* Name */}
        <Text style={styles.label}>Habit Name</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Drink 8 glasses of water"
          placeholderTextColor={COLORS.textLight}
          value={name}
          onChangeText={setName}
          maxLength={60}
        />

        {/* Category */}
        <Text style={styles.label}>Category</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          {HABIT_CATEGORIES.map((cat) => {
            const selected = category === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.chip, selected && { backgroundColor: cat.color, borderColor: cat.color }]}
                onPress={() => setCategory(cat.id)}
              >
                <Text>{cat.icon}</Text>
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{cat.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Frequency */}
        <Text style={styles.label}>Frequency</Text>
        {FREQUENCIES.map((f) => (
          <TouchableOpacity
            key={f.id}
            style={[styles.radioRow, frequency === f.id && styles.radioRowSelected]}
            onPress={() => setFrequency(f.id)}
          >
            <View style={[styles.radio, frequency === f.id && styles.radioSelected]} />
            <Text style={[styles.radioText, frequency === f.id && { color: COLORS.primary }]}>{f.label}</Text>
          </TouchableOpacity>
        ))}

        {/* Custom days picker */}
        {frequency === 'custom' && (
          <View style={styles.daysRow}>
            {DAYS.map((day) => (
              <TouchableOpacity
                key={day.id}
                style={[styles.dayBtn, customDays.includes(day.id) && styles.dayBtnSelected]}
                onPress={() => toggleDay(day.id)}
              >
                <Text style={[styles.dayText, customDays.includes(day.id) && styles.dayTextSelected]}>
                  {day.short}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Reminder */}
        <View style={styles.reminderRow}>
          <View>
            <Text style={styles.label}>Daily Reminder</Text>
            <Text style={styles.reminderSub}>Get notified at a set time every day</Text>
          </View>
          <Switch
            value={reminderEnabled}
            onValueChange={(val) => { setReminderEnabled(val); if (val) setShowTimePicker(Platform.OS === 'ios'); }}
            trackColor={{ false: COLORS.border, true: COLORS.primaryLight }}
            thumbColor={reminderEnabled ? COLORS.primary : COLORS.white}
          />
        </View>

        {reminderEnabled && (
          <View style={styles.timePickerContainer}>
            {/* Time display / tap to pick on Android */}
            <TouchableOpacity
              style={styles.timeDisplay}
              onPress={() => Platform.OS === 'android' && setShowTimePicker(true)}
            >
              <Text style={styles.timeEmoji}>🔔</Text>
              <Text style={styles.timeText}>{formatTime(dateToTime(reminderTime))}</Text>
              {Platform.OS === 'android' && <Text style={styles.tapHint}>tap to change</Text>}
            </TouchableOpacity>

            {/* iOS shows inline picker; Android shows on tap */}
            {(Platform.OS === 'ios' || showTimePicker) && (
              <DateTimePicker
                value={reminderTime}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleTimeChange}
                style={styles.timePicker}
              />
            )}
          </View>
        )}

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>{editingHabit ? 'Save Changes' : 'Create Habit'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SIZES.lg, paddingTop: SIZES.lg, paddingBottom: 60 },
  title: { fontSize: 26, fontWeight: '800', color: COLORS.text, marginBottom: SIZES.lg },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary, marginTop: SIZES.md, marginBottom: 8 },
  input: {
    backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius, padding: SIZES.md,
    fontSize: 16, color: COLORS.text, borderWidth: 1, borderColor: COLORS.border, ...SHADOWS.small,
  },
  chipScroll: { marginBottom: 4 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: COLORS.card, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14, marginRight: 8,
  },
  chipText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  chipTextSelected: { color: COLORS.white },
  radioRow: {
    flexDirection: 'row', alignItems: 'center', padding: SIZES.md,
    backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius,
    marginBottom: 8, borderWidth: 1.5, borderColor: COLORS.border,
  },
  radioRowSelected: { borderColor: COLORS.primary, backgroundColor: '#F0EEFF' },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: COLORS.border, marginRight: SIZES.md },
  radioSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primary },
  radioText: { fontSize: 15, color: COLORS.text, fontWeight: '500' },
  daysRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: SIZES.sm, marginBottom: SIZES.sm },
  dayBtn: {
    width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.card, borderWidth: 1.5, borderColor: COLORS.border,
  },
  dayBtnSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  dayText: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  dayTextSelected: { color: COLORS.white },
  reminderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: SIZES.md },
  reminderSub: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  timePickerContainer: {
    backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius,
    padding: SIZES.md, marginTop: SIZES.sm, ...SHADOWS.small,
  },
  timeDisplay: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm },
  timeEmoji: { fontSize: 24 },
  timeText: { fontSize: 28, fontWeight: '800', color: COLORS.primary },
  tapHint: { fontSize: 12, color: COLORS.textLight, marginLeft: 4 },
  timePicker: { width: '100%' },
  saveBtn: {
    marginTop: SIZES.xl, backgroundColor: COLORS.primary, borderRadius: SIZES.borderRadius,
    padding: SIZES.md, alignItems: 'center', ...SHADOWS.medium,
  },
  saveBtnText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
});
