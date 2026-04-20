import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert,
} from 'react-native';
import { useHabits } from '../context/HabitContext';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import { storage } from '../utils/storage';

export default function ProfileScreen({ navigation, onLogout }) {
  const { userProfile, habits, isPremium, setPremium } = useHabits();

  const handleReset = () => {
    Alert.alert('Reset All Data', 'This will delete all habits and progress. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset', style: 'destructive',
        onPress: async () => {
          await storage.clearAll();
          onLogout?.();
        },
      },
    ]);
  };

  // Dev helper to simulate premium toggle
  const handleTogglePremium = async () => {
    await setPremium(!isPremium);
  };

  const menuItems = [
    { label: 'Upgrade to Premium ⭐', onPress: () => navigation.navigate('Paywall'), color: COLORS.primary, visible: !isPremium },
    { label: `Premium: ${isPremium ? 'Active ✅' : 'Inactive'}  (Dev Toggle)`, onPress: handleTogglePremium, color: COLORS.textSecondary, visible: true },
    { label: '🔔 Notification Settings', onPress: () => navigation.navigate('NotificationSettings'), color: COLORS.text, visible: true },
    { label: '⚖️ Weight Tracker', onPress: () => navigation.navigate('WeightTracker'), color: COLORS.text, visible: true },
    { label: '😊 Mood Journal', onPress: () => navigation.navigate('MoodJournal'), color: COLORS.text, visible: true },
    { label: 'Privacy Policy', onPress: () => {}, color: COLORS.text, visible: true },
    { label: 'Terms of Service', onPress: () => {}, color: COLORS.text, visible: true },
    { label: 'Reset All Data', onPress: handleReset, color: COLORS.danger, visible: true },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{(userProfile?.name ?? 'F')[0].toUpperCase()}</Text>
          </View>
          <Text style={styles.name}>{userProfile?.name ?? 'Friend'}</Text>
          {isPremium && <View style={styles.premiumBadge}><Text style={styles.premiumBadgeText}>⭐ Premium</Text></View>}
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{habits.length}</Text>
            <Text style={styles.statLabel}>Habits</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{userProfile?.goals?.length ?? 0}</Text>
            <Text style={styles.statLabel}>Goals</Text>
          </View>
        </View>

        {/* Menu */}
        <View style={styles.menuCard}>
          {menuItems.filter((i) => i.visible).map((item, idx) => (
            <React.Fragment key={idx}>
              <TouchableOpacity style={styles.menuItem} onPress={item.onPress}>
                <Text style={[styles.menuText, { color: item.color }]}>{item.label}</Text>
                <Text style={styles.chevron}>›</Text>
              </TouchableOpacity>
              {idx < menuItems.filter((i) => i.visible).length - 1 && <View style={styles.separator} />}
            </React.Fragment>
          ))}
        </View>

        <Text style={styles.version}>HabitFlow v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SIZES.lg, paddingTop: SIZES.lg, paddingBottom: 100 },
  avatarSection: { alignItems: 'center', marginBottom: SIZES.xl },
  avatar: {
    width: 88, height: 88, borderRadius: 44, backgroundColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center', marginBottom: SIZES.md, ...SHADOWS.medium,
  },
  avatarText: { fontSize: 36, fontWeight: '800', color: COLORS.white },
  name: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  premiumBadge: {
    marginTop: 8, backgroundColor: '#FFF9E6', borderRadius: 12,
    paddingHorizontal: 12, paddingVertical: 4, borderWidth: 1, borderColor: '#FFD700',
  },
  premiumBadgeText: { fontSize: 12, fontWeight: '700', color: '#B8860B' },
  statsRow: { flexDirection: 'row', gap: SIZES.md, marginBottom: SIZES.xl },
  statCard: {
    flex: 1, backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius,
    padding: SIZES.lg, alignItems: 'center', ...SHADOWS.small,
  },
  statNum: { fontSize: 32, fontWeight: '800', color: COLORS.primary },
  statLabel: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  menuCard: { backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius, ...SHADOWS.small, marginBottom: SIZES.lg },
  menuItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SIZES.md },
  menuText: { fontSize: 15, fontWeight: '500' },
  chevron: { fontSize: 20, color: COLORS.textLight },
  separator: { height: 1, backgroundColor: COLORS.border, marginHorizontal: SIZES.md },
  version: { textAlign: 'center', color: COLORS.textLight, fontSize: 12 },
});
