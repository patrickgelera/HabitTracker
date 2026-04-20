import React, { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View, Text, Switch, TouchableOpacity, StyleSheet,
  ScrollView, Platform, Alert,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { storage } from '../utils/storage';
import { scheduleDailyReminder, scheduleWeeklyReminder, cancelNotification, scheduleWaterReminders, cancelWaterReminders, requestPermissions } from '../utils/notifications';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';

const INTERVALS = [1, 1.5, 2, 3, 4];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function TimeRow({ label, sub, enabled, onToggle, time, onTimeChange, color = COLORS.primary }) {
  const [show, setShow] = useState(false);
  const date = (() => { const d = new Date(); const [h, m] = time.split(':').map(Number); d.setHours(h, m); return d; })();
  const fmt = () => { const [h, m] = time.split(':').map(Number); const ap = h >= 12 ? 'PM' : 'AM'; return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${ap}`; };

  return (
    <View style={styles.settingRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.settingLabel}>{label}</Text>
        {sub ? <Text style={styles.settingSub}>{sub}</Text> : null}
        {enabled && (
          <TouchableOpacity onPress={() => Platform.OS === 'android' ? setShow(true) : setShow(!show)}>
            <Text style={[styles.timeBtn, { color }]}>{fmt()} {Platform.OS === 'android' ? '(tap to change)' : ''}</Text>
          </TouchableOpacity>
        )}
        {show && enabled && (
          <DateTimePicker
            value={date} mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(e, d) => { if (Platform.OS === 'android') setShow(false); if (d) { const h = String(d.getHours()).padStart(2, '0'); const m = String(d.getMinutes()).padStart(2, '0'); onTimeChange(`${h}:${m}`); } }}
          />
        )}
      </View>
      <Switch value={enabled} onValueChange={onToggle} trackColor={{ false: COLORS.border, true: color + '80' }} thumbColor={enabled ? color : COLORS.white} />
    </View>
  );
}

export default function NotificationSettingsScreen() {
  const [settings, setSettings] = useState(null);
  const [water, setWater] = useState(null);

  useEffect(() => {
    Promise.all([storage.getNotificationSettings(), storage.getWaterSettings()])
      .then(([s, w]) => { setSettings(s); setWater(w); });
  }, []);

  const updateSetting = async (key, patch) => {
    const updated = { ...settings, [key]: { ...settings[key], ...patch } };
    setSettings(updated);
    await storage.saveNotificationSettings(updated);
  };

  const toggleAppReminder = async (key, enabled) => {
    const s = settings[key];
    if (enabled) {
      await requestPermissions();
      let id;
      if (key === 'weeklySummary') {
        id = await scheduleWeeklyReminder({ title: '📊 Weekly Progress', body: "See how your habits went this week!", day: s.day ?? 0, time: s.time, data: { type: key } });
      } else {
        const messages = {
          morningMotivation: { title: '🌅 Good morning!', body: "Ready to crush your habits today? Let's go!" },
          streakAtRisk: { title: '⚠️ Streak at risk!', body: "You haven't completed your habits yet today. Don't break the streak!" },
          weightReminder: { title: '⚖️ Weigh-in reminder', body: 'Time to log your weight for today!' },
          moodReminder: { title: '😊 How was your day?', body: "Take a moment to log your mood and journal." },
        };
        id = await scheduleDailyReminder({ ...messages[key], time: s.time, data: { type: key } });
      }
      await updateSetting(key, { enabled: true, notificationId: id });
    } else {
      await cancelNotification(s.notificationId);
      await updateSetting(key, { enabled: false, notificationId: null });
    }
  };

  const handleTimeChange = async (key, time) => {
    const s = settings[key];
    if (s.notificationId) await cancelNotification(s.notificationId);
    await updateSetting(key, { time, notificationId: null, enabled: false });
  };

  const toggleWater = async (enabled) => {
    if (enabled) {
      await requestPermissions();
      const ids = await scheduleWaterReminders(water);
      const updated = { ...water, enabled: true, notificationIds: ids };
      setWater(updated);
      await storage.saveWaterSettings(updated);
    } else {
      await cancelWaterReminders(water.notificationIds);
      const updated = { ...water, enabled: false, notificationIds: [] };
      setWater(updated);
      await storage.saveWaterSettings(updated);
    }
  };

  const updateWater = async (patch) => {
    const updated = { ...water, ...patch };
    if (updated.enabled) {
      await cancelWaterReminders(updated.notificationIds);
      const ids = await scheduleWaterReminders(updated);
      updated.notificationIds = ids;
    }
    setWater(updated);
    await storage.saveWaterSettings(updated);
  };

  if (!settings || !water) return null;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>🔔 Notifications</Text>

        {/* App-level */}
        <Text style={styles.sectionTitle}>Daily Reminders</Text>
        <View style={styles.card}>
          <TimeRow label="Morning Motivation 🌅" sub="A daily boost to start your day" enabled={settings.morningMotivation.enabled} time={settings.morningMotivation.time} onToggle={(v) => toggleAppReminder('morningMotivation', v)} onTimeChange={(t) => handleTimeChange('morningMotivation', t)} color="#FF9800" />
          <View style={styles.divider} />
          <TimeRow label="Streak at Risk ⚠️" sub="Alert if habits not done by set time" enabled={settings.streakAtRisk.enabled} time={settings.streakAtRisk.time} onToggle={(v) => toggleAppReminder('streakAtRisk', v)} onTimeChange={(t) => handleTimeChange('streakAtRisk', t)} color={COLORS.danger} />
          <View style={styles.divider} />
          <TimeRow label="Weight Check-in ⚖️" sub="Daily nudge to log your weight" enabled={settings.weightReminder.enabled} time={settings.weightReminder.time} onToggle={(v) => toggleAppReminder('weightReminder', v)} onTimeChange={(t) => handleTimeChange('weightReminder', t)} color="#607D8B" />
          <View style={styles.divider} />
          <TimeRow label="Mood Journal 😊" sub="Evening check-in for your mood" enabled={settings.moodReminder.enabled} time={settings.moodReminder.time} onToggle={(v) => toggleAppReminder('moodReminder', v)} onTimeChange={(t) => handleTimeChange('moodReminder', t)} color="#E91E63" />
        </View>

        {/* Weekly */}
        <Text style={styles.sectionTitle}>Weekly</Text>
        <View style={styles.card}>
          <TimeRow label="Weekly Summary 📊" sub="Every Sunday progress overview" enabled={settings.weeklySummary.enabled} time={settings.weeklySummary.time} onToggle={(v) => toggleAppReminder('weeklySummary', v)} onTimeChange={(t) => handleTimeChange('weeklySummary', t)} color={COLORS.primary} />
        </View>

        {/* Water */}
        <Text style={styles.sectionTitle}>💧 Water Reminders</Text>
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Interval Reminders</Text>
              <Text style={styles.settingSub}>Get reminded to drink water throughout the day</Text>
            </View>
            <Switch value={water.enabled} onValueChange={toggleWater} trackColor={{ false: COLORS.border, true: '#2196F380' }} thumbColor={water.enabled ? '#2196F3' : COLORS.white} />
          </View>

          {water.enabled && (
            <>
              <View style={styles.divider} />
              <Text style={styles.subLabel}>Every how many hours?</Text>
              <View style={styles.chipRow}>
                {INTERVALS.map((h) => (
                  <TouchableOpacity key={h} style={[styles.chip, water.intervalHours === h && styles.chipActive]} onPress={() => updateWater({ intervalHours: h })}>
                    <Text style={[styles.chipText, water.intervalHours === h && styles.chipTextActive]}>{h}h</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.divider} />
              <Text style={styles.subLabel}>Active hours: {water.startHour}:00 – {water.endHour}:00</Text>
              <View style={styles.chipRow}>
                {[6, 7, 8, 9].map((h) => (
                  <TouchableOpacity key={h} style={[styles.chip, water.startHour === h && styles.chipActive]} onPress={() => updateWater({ startHour: h })}>
                    <Text style={[styles.chipText, water.startHour === h && styles.chipTextActive]}>{h}am</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.chipRow}>
                {[20, 21, 22, 23].map((h) => (
                  <TouchableOpacity key={h} style={[styles.chip, water.endHour === h && styles.chipActive]} onPress={() => updateWater({ endHour: h })}>
                    <Text style={[styles.chipText, water.endHour === h && styles.chipTextActive]}>{h - 12}pm</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}
        </View>

        <Text style={styles.note}>Note: Per-habit reminders are set individually when creating or editing a habit.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SIZES.lg, paddingTop: SIZES.lg, paddingBottom: 60 },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.text, marginBottom: SIZES.lg },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: SIZES.sm, marginTop: SIZES.md },
  card: { backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius, padding: SIZES.md, ...SHADOWS.small, marginBottom: SIZES.md },
  settingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: SIZES.sm },
  settingLabel: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  settingSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  timeBtn: { fontSize: 13, fontWeight: '700', marginTop: 4 },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: SIZES.sm },
  subLabel: { fontSize: 13, color: COLORS.textSecondary, marginBottom: SIZES.sm },
  chipRow: { flexDirection: 'row', gap: SIZES.sm, marginBottom: SIZES.sm },
  chip: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.border },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  chipTextActive: { color: COLORS.white },
  note: { fontSize: 12, color: COLORS.textLight, textAlign: 'center', marginTop: SIZES.sm },
});
