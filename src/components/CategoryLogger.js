import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert,
} from 'react-native';
import { useHabits } from '../context/HabitContext';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';

// ─── Shared helpers ──────────────────────────────────────────────────────────

function Section({ title, children, color }) {
  return (
    <View style={[styles.section, { borderLeftColor: color }]}>
      <Text style={[styles.sectionTitle, { color }]}>{title}</Text>
      {children}
    </View>
  );
}

function SaveButton({ onPress, color, saved }) {
  return (
    <TouchableOpacity style={[styles.saveBtn, { backgroundColor: saved ? COLORS.success : color }]} onPress={onPress}>
      <Text style={styles.saveBtnText}>{saved ? '✅ Saved!' : 'Save Log'}</Text>
    </TouchableOpacity>
  );
}

function Counter({ value, onChange, min = 0, max = 99, label }) {
  return (
    <View style={styles.counterRow}>
      <Text style={styles.counterLabel}>{label}</Text>
      <View style={styles.counter}>
        <TouchableOpacity style={styles.counterBtn} onPress={() => onChange(Math.max(min, value - 1))}>
          <Text style={styles.counterBtnText}>−</Text>
        </TouchableOpacity>
        <Text style={styles.counterValue}>{value}</Text>
        <TouchableOpacity style={styles.counterBtn} onPress={() => onChange(Math.min(max, value + 1))}>
          <Text style={styles.counterBtnText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function StarRating({ value, onChange, color }) {
  return (
    <View style={styles.starRow}>
      {[1, 2, 3, 4, 5].map((i) => (
        <TouchableOpacity key={i} onPress={() => onChange(i)}>
          <Text style={[styles.star, { opacity: i <= value ? 1 : 0.25 }]}>★</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ─── Health ──────────────────────────────────────────────────────────────────

function HealthLogger({ habit, log, onSave }) {
  const [energy, setEnergy] = useState(log?.energy ?? 3);
  const [steps, setSteps] = useState(log?.steps ?? 0);
  const [saved, setSaved] = useState(false);
  const levels = ['😴', '😐', '🙂', '😄', '🤩'];

  const save = () => {
    onSave({ energy, steps });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <View>
      <Section title="Energy Level" color={habit.color}>
        <View style={styles.moodRow}>
          {levels.map((e, i) => (
            <TouchableOpacity key={i} style={[styles.moodBtn, energy === i + 1 && { backgroundColor: habit.color }]} onPress={() => setEnergy(i + 1)}>
              <Text style={styles.moodEmoji}>{e}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Section>
      <Section title="Steps Today" color={habit.color}>
        <TextInput
          style={styles.input}
          placeholder="Enter steps (e.g. 8000)"
          placeholderTextColor={COLORS.textLight}
          value={steps === 0 ? '' : String(steps)}
          onChangeText={(v) => setSteps(Number(v.replace(/[^0-9]/g, '')) || 0)}
          keyboardType="number-pad"
        />
      </Section>
      <SaveButton onPress={save} color={habit.color} saved={saved} />
    </View>
  );
}

// ─── Mindfulness ─────────────────────────────────────────────────────────────

function MindfulnessLogger({ habit, log, onSave }) {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(log?.seconds ?? 0);
  const [mood, setMood] = useState(log?.mood ?? 3);
  const [saved, setSaved] = useState(false);
  const interval = useRef(null);
  const moods = ['😰', '😟', '😐', '😌', '🧘'];

  useEffect(() => {
    if (running) {
      interval.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } else {
      clearInterval(interval.current);
    }
    return () => clearInterval(interval.current);
  }, [running]);

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const save = () => {
    onSave({ seconds, mood });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <View>
      <Section title="Meditation Timer" color={habit.color}>
        <Text style={[styles.timerDisplay, { color: habit.color }]}>{fmt(seconds)}</Text>
        <View style={styles.timerBtns}>
          <TouchableOpacity style={[styles.timerBtn, { backgroundColor: running ? COLORS.danger : habit.color }]} onPress={() => setRunning(!running)}>
            <Text style={styles.timerBtnText}>{running ? '⏸ Pause' : '▶ Start'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.timerBtn, { backgroundColor: COLORS.border }]} onPress={() => { setRunning(false); setSeconds(0); }}>
            <Text style={[styles.timerBtnText, { color: COLORS.text }]}>↺ Reset</Text>
          </TouchableOpacity>
        </View>
      </Section>
      <Section title="How do you feel?" color={habit.color}>
        <View style={styles.moodRow}>
          {moods.map((m, i) => (
            <TouchableOpacity key={i} style={[styles.moodBtn, mood === i + 1 && { backgroundColor: habit.color }]} onPress={() => setMood(i + 1)}>
              <Text style={styles.moodEmoji}>{m}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Section>
      <SaveButton onPress={save} color={habit.color} saved={saved} />
    </View>
  );
}

// ─── Fitness ─────────────────────────────────────────────────────────────────

function FitnessLogger({ habit, log, onSave }) {
  const [exercises, setExercises] = useState(log?.exercises ?? []);
  const [name, setName] = useState('');
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState(10);
  const [saved, setSaved] = useState(false);

  const addExercise = () => {
    if (!name.trim()) return;
    setExercises([...exercises, { name: name.trim(), sets, reps }]);
    setName('');
    setSets(3);
    setReps(10);
  };

  const remove = (i) => setExercises(exercises.filter((_, idx) => idx !== i));

  const save = () => {
    if (exercises.length === 0) return Alert.alert('Add at least one exercise');
    onSave({ exercises });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <View>
      <Section title="Log Exercise" color={habit.color}>
        <TextInput
          style={styles.input}
          placeholder="Exercise name (e.g. Push-ups)"
          placeholderTextColor={COLORS.textLight}
          value={name}
          onChangeText={setName}
        />
        <Counter value={sets} onChange={setSets} min={1} max={20} label="Sets" />
        <Counter value={reps} onChange={setReps} min={1} max={100} label="Reps" />
        <TouchableOpacity style={[styles.addExBtn, { borderColor: habit.color }]} onPress={addExercise}>
          <Text style={[styles.addExBtnText, { color: habit.color }]}>+ Add Exercise</Text>
        </TouchableOpacity>
      </Section>

      {exercises.length > 0 && (
        <Section title="Today's Workout" color={habit.color}>
          {exercises.map((ex, i) => (
            <View key={i} style={styles.exRow}>
              <Text style={styles.exName}>{ex.name}</Text>
              <Text style={styles.exDetail}>{ex.sets} × {ex.reps}</Text>
              <TouchableOpacity onPress={() => remove(i)}>
                <Text style={{ color: COLORS.danger }}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}
        </Section>
      )}

      <SaveButton onPress={save} color={habit.color} saved={saved} />
    </View>
  );
}

// ─── Sleep ────────────────────────────────────────────────────────────────────

function SleepLogger({ habit, log, onSave }) {
  const [hours, setHours] = useState(log?.hours ?? 7);
  const [quality, setQuality] = useState(log?.quality ?? 3);
  const [saved, setSaved] = useState(false);

  const save = () => {
    onSave({ hours, quality });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <View>
      <Section title="Hours Slept" color={habit.color}>
        <View style={styles.hoursRow}>
          {[4, 5, 6, 7, 8, 9].map((h) => (
            <TouchableOpacity key={h} style={[styles.hourBtn, hours === h && { backgroundColor: habit.color, borderColor: habit.color }]} onPress={() => setHours(h)}>
              <Text style={[styles.hourText, hours === h && { color: COLORS.white }]}>{h}h</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Section>
      <Section title="Sleep Quality" color={habit.color}>
        <StarRating value={quality} onChange={setQuality} color={habit.color} />
        <Text style={styles.qualityLabel}>
          {['Poor', 'Fair', 'Good', 'Great', 'Amazing'][quality - 1]}
        </Text>
      </Section>
      <SaveButton onPress={save} color={habit.color} saved={saved} />
    </View>
  );
}

// ─── Nutrition ────────────────────────────────────────────────────────────────

function NutritionLogger({ habit, log, onSave }) {
  const [water, setWater] = useState(log?.water ?? 0);
  const [meals, setMeals] = useState(log?.meals ?? []);
  const [saved, setSaved] = useState(false);
  const mealOptions = ['🌅 Breakfast', '☀️ Lunch', '🌙 Dinner', '🍎 Snack'];

  const toggleMeal = (meal) =>
    setMeals((prev) => prev.includes(meal) ? prev.filter((m) => m !== meal) : [...prev, meal]);

  const save = () => {
    onSave({ water, meals });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <View>
      <Section title="Water Intake" color={habit.color}>
        <View style={styles.waterRow}>
          {Array.from({ length: 8 }, (_, i) => (
            <TouchableOpacity key={i} onPress={() => setWater(i + 1)}>
              <Text style={[styles.waterGlass, { opacity: i < water ? 1 : 0.25 }]}>💧</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.waterLabel}>{water} / 8 glasses</Text>
      </Section>
      <Section title="Meals Today" color={habit.color}>
        <View style={styles.mealGrid}>
          {mealOptions.map((m) => (
            <TouchableOpacity
              key={m}
              style={[styles.mealChip, meals.includes(m) && { backgroundColor: habit.color, borderColor: habit.color }]}
              onPress={() => toggleMeal(m)}
            >
              <Text style={[styles.mealText, meals.includes(m) && { color: COLORS.white }]}>{m}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Section>
      <SaveButton onPress={save} color={habit.color} saved={saved} />
    </View>
  );
}

// ─── Learning ─────────────────────────────────────────────────────────────────

function LearningLogger({ habit, log, onSave }) {
  const [minutes, setMinutes] = useState(log?.minutes ?? 0);
  const [topic, setTopic] = useState(log?.topic ?? '');
  const [notes, setNotes] = useState(log?.notes ?? '');
  const [saved, setSaved] = useState(false);

  const save = () => {
    if (minutes === 0) return Alert.alert('Log at least 1 minute of learning');
    onSave({ minutes, topic, notes });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <View>
      <Section title="Minutes Studied" color={habit.color}>
        <View style={styles.minutesBtns}>
          {[10, 20, 30, 45, 60, 90].map((m) => (
            <TouchableOpacity
              key={m}
              style={[styles.minBtn, minutes === m && { backgroundColor: habit.color, borderColor: habit.color }]}
              onPress={() => setMinutes(m)}
            >
              <Text style={[styles.minBtnText, minutes === m && { color: COLORS.white }]}>{m}m</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Section>
      <Section title="What did you learn?" color={habit.color}>
        <TextInput style={styles.input} placeholder="Topic / subject" placeholderTextColor={COLORS.textLight} value={topic} onChangeText={setTopic} />
        <TextInput
          style={[styles.input, styles.multiline]} placeholder="Notes (optional)"
          placeholderTextColor={COLORS.textLight} value={notes} onChangeText={setNotes}
          multiline numberOfLines={3}
        />
      </Section>
      <SaveButton onPress={save} color={habit.color} saved={saved} />
    </View>
  );
}

// ─── Social ───────────────────────────────────────────────────────────────────

function SocialLogger({ habit, log, onSave }) {
  const [who, setWho] = useState(log?.who ?? '');
  const [how, setHow] = useState(log?.how ?? 3);
  const [saved, setSaved] = useState(false);
  const feelings = ['😶', '😑', '😊', '😁', '🥳'];

  const save = () => {
    if (!who.trim()) return Alert.alert('Enter who you connected with');
    onSave({ who, how });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <View>
      <Section title="Who did you connect with?" color={habit.color}>
        <TextInput
          style={styles.input} placeholder="Name or relationship (e.g. Mom, best friend)"
          placeholderTextColor={COLORS.textLight} value={who} onChangeText={setWho}
        />
      </Section>
      <Section title="How did it feel?" color={habit.color}>
        <View style={styles.moodRow}>
          {feelings.map((f, i) => (
            <TouchableOpacity key={i} style={[styles.moodBtn, how === i + 1 && { backgroundColor: habit.color }]} onPress={() => setHow(i + 1)}>
              <Text style={styles.moodEmoji}>{f}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Section>
      <SaveButton onPress={save} color={habit.color} saved={saved} />
    </View>
  );
}

// ─── Finance ──────────────────────────────────────────────────────────────────

function FinanceLogger({ habit, log, onSave }) {
  const [saved_amount, setSavedAmount] = useState(log?.saved_amount ?? '');
  const [expense, setExpense] = useState(log?.expense ?? '');
  const [skipped, setSkipped] = useState(log?.skipped ?? false);
  const [saved, setSaved] = useState(false);

  const save = () => {
    onSave({ saved_amount, expense, skipped });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <View>
      <Section title="Amount Saved Today ($)" color={habit.color}>
        <TextInput
          style={styles.input} placeholder="0.00" placeholderTextColor={COLORS.textLight}
          value={saved_amount} onChangeText={setSavedAmount} keyboardType="decimal-pad"
        />
      </Section>
      <Section title="Biggest Expense Today ($)" color={habit.color}>
        <TextInput
          style={styles.input} placeholder="0.00" placeholderTextColor={COLORS.textLight}
          value={expense} onChangeText={setExpense} keyboardType="decimal-pad"
        />
      </Section>
      <Section title="Did you skip an impulse buy?" color={habit.color}>
        <TouchableOpacity
          style={[styles.toggleBtn, skipped && { backgroundColor: habit.color, borderColor: habit.color }]}
          onPress={() => setSkipped(!skipped)}
        >
          <Text style={[styles.toggleText, skipped && { color: COLORS.white }]}>
            {skipped ? '✅ Yes, I resisted!' : 'Tap if yes'}
          </Text>
        </TouchableOpacity>
      </Section>
      <SaveButton onPress={save} color={habit.color} saved={saved} />
    </View>
  );
}

// ─── Creativity ───────────────────────────────────────────────────────────────

function CreativityLogger({ habit, log, onSave }) {
  const [what, setWhat] = useState(log?.what ?? '');
  const [medium, setMedium] = useState(log?.medium ?? '');
  const [energy, setEnergy] = useState(log?.energy ?? 3);
  const [saved, setSaved] = useState(false);
  const mediums = ['✏️ Drawing', '✍️ Writing', '🎵 Music', '📷 Photo', '💻 Digital', '🎭 Other'];
  const energyLevels = ['🪨', '😴', '🤔', '💡', '🎨'];

  const save = () => {
    if (!what.trim()) return Alert.alert('Describe what you created');
    onSave({ what, medium, energy });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <View>
      <Section title="What did you create?" color={habit.color}>
        <TextInput
          style={[styles.input, styles.multiline]} placeholder="Describe your creative work..."
          placeholderTextColor={COLORS.textLight} value={what} onChangeText={setWhat}
          multiline numberOfLines={3}
        />
      </Section>
      <Section title="Medium" color={habit.color}>
        <View style={styles.mealGrid}>
          {mediums.map((m) => (
            <TouchableOpacity
              key={m}
              style={[styles.mealChip, medium === m && { backgroundColor: habit.color, borderColor: habit.color }]}
              onPress={() => setMedium(m)}
            >
              <Text style={[styles.mealText, medium === m && { color: COLORS.white }]}>{m}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Section>
      <Section title="Creative Energy" color={habit.color}>
        <View style={styles.moodRow}>
          {energyLevels.map((e, i) => (
            <TouchableOpacity key={i} style={[styles.moodBtn, energy === i + 1 && { backgroundColor: habit.color }]} onPress={() => setEnergy(i + 1)}>
              <Text style={styles.moodEmoji}>{e}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Section>
      <SaveButton onPress={save} color={habit.color} saved={saved} />
    </View>
  );
}

// ─── Other ────────────────────────────────────────────────────────────────────

function OtherLogger({ habit, log, onSave }) {
  const [note, setNote] = useState(log?.note ?? '');
  const [rating, setRating] = useState(log?.rating ?? 3);
  const [saved, setSaved] = useState(false);

  const save = () => {
    onSave({ note, rating });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <View>
      <Section title="How did it go?" color={habit.color}>
        <StarRating value={rating} onChange={setRating} color={habit.color} />
      </Section>
      <Section title="Notes" color={habit.color}>
        <TextInput
          style={[styles.input, styles.multiline]} placeholder="Add a note (optional)"
          placeholderTextColor={COLORS.textLight} value={note} onChangeText={setNote}
          multiline numberOfLines={3}
        />
      </Section>
      <SaveButton onPress={save} color={habit.color} saved={saved} />
    </View>
  );
}

// ─── Main export ─────────────────────────────────────────────────────────────

const LOGGERS = {
  health: HealthLogger,
  mindfulness: MindfulnessLogger,
  fitness: FitnessLogger,
  sleep: SleepLogger,
  nutrition: NutritionLogger,
  learning: LearningLogger,
  social: SocialLogger,
  finance: FinanceLogger,
  creativity: CreativityLogger,
  other: OtherLogger,
};

export default function CategoryLogger({ habit }) {
  const { saveLog, getTodayLog } = useHabits();
  const log = getTodayLog(habit.id);
  const Logger = LOGGERS[habit.category] ?? OtherLogger;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.heading}>Today's Log</Text>
      <Logger habit={habit} log={log} onSave={(data) => saveLog(habit.id, data)} />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  wrapper: { marginTop: SIZES.lg },
  heading: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: SIZES.md },
  section: {
    backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius,
    padding: SIZES.md, marginBottom: SIZES.md,
    borderLeftWidth: 4, ...SHADOWS.small,
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', marginBottom: SIZES.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  saveBtn: { borderRadius: SIZES.borderRadius, padding: SIZES.md, alignItems: 'center', marginTop: SIZES.sm, ...SHADOWS.medium },
  saveBtnText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  moodRow: { flexDirection: 'row', justifyContent: 'space-between' },
  moodBtn: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background },
  moodEmoji: { fontSize: 24 },
  counterRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SIZES.sm },
  counterLabel: { fontSize: 14, color: COLORS.text, fontWeight: '500' },
  counter: { flexDirection: 'row', alignItems: 'center', gap: SIZES.md },
  counterBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border },
  counterBtnText: { fontSize: 20, color: COLORS.text, lineHeight: 24 },
  counterValue: { fontSize: 20, fontWeight: '700', color: COLORS.text, minWidth: 36, textAlign: 'center' },
  starRow: { flexDirection: 'row', gap: SIZES.sm },
  star: { fontSize: 36, color: '#FFD700' },
  qualityLabel: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, textAlign: 'center' },
  input: {
    backgroundColor: COLORS.background, borderRadius: SIZES.borderRadius,
    padding: SIZES.md, fontSize: 15, color: COLORS.text,
    borderWidth: 1, borderColor: COLORS.border, marginBottom: SIZES.sm,
  },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  timerDisplay: { fontSize: 56, fontWeight: '900', textAlign: 'center', letterSpacing: 4, marginBottom: SIZES.md },
  timerBtns: { flexDirection: 'row', gap: SIZES.md },
  timerBtn: { flex: 1, borderRadius: SIZES.borderRadius, padding: SIZES.md, alignItems: 'center' },
  timerBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
  hoursRow: { flexDirection: 'row', justifyContent: 'space-between' },
  hourBtn: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background, borderWidth: 1.5, borderColor: COLORS.border },
  hourText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  waterRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: SIZES.sm },
  waterGlass: { fontSize: 28 },
  waterLabel: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4 },
  mealGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SIZES.sm },
  mealChip: { borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.background },
  mealText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  minutesBtns: { flexDirection: 'row', flexWrap: 'wrap', gap: SIZES.sm },
  minBtn: { width: 56, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.background },
  minBtnText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  addExBtn: { borderWidth: 1.5, borderRadius: SIZES.borderRadius, padding: SIZES.sm, alignItems: 'center', marginTop: SIZES.sm },
  addExBtnText: { fontWeight: '700', fontSize: 14 },
  exRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  exName: { flex: 1, fontSize: 14, color: COLORS.text, fontWeight: '500' },
  exDetail: { fontSize: 14, color: COLORS.textSecondary, marginRight: SIZES.md },
  toggleBtn: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: SIZES.borderRadius, padding: SIZES.md, alignItems: 'center' },
  toggleText: { fontSize: 14, fontWeight: '600', color: COLORS.text },
});
