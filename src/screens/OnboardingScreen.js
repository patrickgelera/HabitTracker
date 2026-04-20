import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import { HABIT_CATEGORIES } from '../constants/habits';
import { useHabits } from '../context/HabitContext';
import { storage } from '../utils/storage';

export default function OnboardingScreen({ onComplete }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [selectedGoals, setSelectedGoals] = useState([]);
  const { setProfile, addHabit } = useHabits();

  const toggleGoal = (id) => {
    setSelectedGoals((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  };

  const handleFinish = async () => {
    await setProfile({ name: name.trim() || 'Friend', goals: selectedGoals });
    await storage.setOnboarded(true);

    // Seed one starter habit per selected goal (up to 3)
    selectedGoals.slice(0, 3).forEach((goalId) => {
      const cat = HABIT_CATEGORIES.find((c) => c.id === goalId);
      if (cat) {
        addHabit({
          name: `Daily ${cat.label}`,
          category: cat.id,
          frequency: 'daily',
          customDays: [],
          reminderTime: null,
          color: cat.color,
          icon: cat.icon,
        });
      }
    });

    onComplete();
  };

  const steps = [
    // Step 0 — welcome + name
    <View style={styles.stepContainer} key="step0">
      <Text style={styles.emoji}>👋</Text>
      <Text style={styles.title}>Welcome to{'\n'}HabitFlow</Text>
      <Text style={styles.subtitle}>Build habits. Transform your life.</Text>
      <TextInput
        style={styles.input}
        placeholder="What's your name?"
        placeholderTextColor={COLORS.textLight}
        value={name}
        onChangeText={setName}
        maxLength={30}
      />
      <TouchableOpacity
        style={[styles.btn, !name.trim() && styles.btnDisabled]}
        onPress={() => name.trim() && setStep(1)}
      >
        <Text style={styles.btnText}>Get Started</Text>
      </TouchableOpacity>
    </View>,

    // Step 1 — goal selection
    <View style={styles.stepContainer} key="step1">
      <Text style={styles.emoji}>🎯</Text>
      <Text style={styles.title}>What do you want{'\n'}to improve?</Text>
      <Text style={styles.subtitle}>Select all that apply</Text>
      <ScrollView showsVerticalScrollIndicator={false} style={styles.goalScroll}>
        <View style={styles.goalGrid}>
          {HABIT_CATEGORIES.map((cat) => {
            const selected = selectedGoals.includes(cat.id);
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.goalChip, selected && { backgroundColor: cat.color, borderColor: cat.color }]}
                onPress={() => toggleGoal(cat.id)}
              >
                <Text style={styles.goalIcon}>{cat.icon}</Text>
                <Text style={[styles.goalLabel, selected && styles.goalLabelSelected]}>{cat.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
      <TouchableOpacity
        style={[styles.btn, selectedGoals.length === 0 && styles.btnDisabled]}
        onPress={() => selectedGoals.length > 0 && handleFinish()}
      >
        <Text style={styles.btnText}>Let's Go! 🚀</Text>
      </TouchableOpacity>
    </View>,
  ];

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        {steps[step]}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  stepContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SIZES.lg },
  emoji: { fontSize: 64, marginBottom: SIZES.md },
  title: { fontSize: 32, fontWeight: '800', color: COLORS.text, textAlign: 'center', marginBottom: SIZES.sm },
  subtitle: { fontSize: 16, color: COLORS.textSecondary, marginBottom: SIZES.xl, textAlign: 'center' },
  input: {
    width: '100%', backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius,
    padding: SIZES.md, fontSize: 16, color: COLORS.text, marginBottom: SIZES.lg,
    borderWidth: 1, borderColor: COLORS.border, ...SHADOWS.small,
  },
  btn: {
    backgroundColor: COLORS.primary, borderRadius: SIZES.borderRadius,
    paddingVertical: SIZES.md, paddingHorizontal: SIZES.xxl, ...SHADOWS.medium,
  },
  btnDisabled: { backgroundColor: COLORS.border },
  btnText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  goalScroll: { width: '100%', maxHeight: 340, marginBottom: SIZES.lg },
  goalGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: SIZES.sm },
  goalChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: COLORS.card, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14, margin: 4,
    ...SHADOWS.small,
  },
  goalIcon: { fontSize: 18 },
  goalLabel: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  goalLabelSelected: { color: COLORS.white },
});
