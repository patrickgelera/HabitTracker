import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
} from 'react-native';
import { useHabits } from '../context/HabitContext';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';

const FEATURES = [
  { icon: '∞', label: 'Unlimited habits (free = 3 max)' },
  { icon: '🚫', label: 'No ads, ever' },
  { icon: '📊', label: 'Advanced analytics & insights' },
  { icon: '🔔', label: 'Multiple daily reminders per habit' },
  { icon: '🎨', label: 'Custom habit colors & icons' },
  { icon: '☁️', label: 'Cloud backup & sync' },
];

export default function PaywallScreen({ navigation }) {
  const { setPremium } = useHabits();

  const handleSubscribe = async (plan) => {
    // TODO: wire up RevenueCat here
    await setPremium(true);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.heroEmoji}>⭐</Text>
          <Text style={styles.heroTitle}>HabitFlow Premium</Text>
          <Text style={styles.heroSubtitle}>Unlock your full potential</Text>
        </View>

        {/* Features */}
        <View style={styles.featureList}>
          {FEATURES.map((f, i) => (
            <View key={i} style={styles.featureRow}>
              <Text style={styles.featureIcon}>{f.icon}</Text>
              <Text style={styles.featureText}>{f.label}</Text>
            </View>
          ))}
        </View>

        {/* Plans */}
        <TouchableOpacity style={[styles.planCard, styles.planPopular]} onPress={() => handleSubscribe('yearly')}>
          <View style={styles.popularBadge}>
            <Text style={styles.popularText}>BEST VALUE</Text>
          </View>
          <Text style={styles.planTitle}>Annual</Text>
          <Text style={styles.planPrice}>$29.99 / year</Text>
          <Text style={styles.planSavings}>Save 58% vs monthly</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.planCard} onPress={() => handleSubscribe('monthly')}>
          <Text style={styles.planTitle}>Monthly</Text>
          <Text style={styles.planPrice}>$5.99 / month</Text>
        </TouchableOpacity>

        <Text style={styles.legal}>
          Subscription auto-renews. Cancel anytime in App Store / Google Play settings.
          Payment charged to your account upon purchase confirmation.
        </Text>

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.skip}>Maybe later</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SIZES.lg, paddingTop: SIZES.lg, paddingBottom: 40 },
  hero: { alignItems: 'center', paddingVertical: SIZES.xl },
  heroEmoji: { fontSize: 64, marginBottom: SIZES.sm },
  heroTitle: { fontSize: 30, fontWeight: '900', color: COLORS.text },
  heroSubtitle: { fontSize: 16, color: COLORS.textSecondary, marginTop: 4 },
  featureList: {
    backgroundColor: COLORS.card, borderRadius: SIZES.borderRadiusLg,
    padding: SIZES.lg, marginBottom: SIZES.lg, ...SHADOWS.small,
  },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: SIZES.md, marginBottom: 12 },
  featureIcon: { fontSize: 20, width: 28, textAlign: 'center' },
  featureText: { fontSize: 14, color: COLORS.text, fontWeight: '500', flex: 1 },
  planCard: {
    backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius,
    padding: SIZES.lg, marginBottom: SIZES.md, alignItems: 'center',
    borderWidth: 2, borderColor: COLORS.border, ...SHADOWS.small,
  },
  planPopular: { borderColor: COLORS.primary, position: 'relative', paddingTop: 28 },
  popularBadge: {
    position: 'absolute', top: -1, right: -1,
    backgroundColor: COLORS.primary, borderRadius: '0 12px 0 12px',
    paddingHorizontal: 12, paddingVertical: 4,
    borderTopRightRadius: SIZES.borderRadius, borderBottomLeftRadius: SIZES.borderRadius,
  },
  popularText: { color: COLORS.white, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  planTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  planPrice: { fontSize: 28, fontWeight: '900', color: COLORS.primary, marginTop: 4 },
  planSavings: { fontSize: 13, color: COLORS.success, fontWeight: '600', marginTop: 2 },
  legal: {
    fontSize: 11, color: COLORS.textLight, textAlign: 'center',
    marginTop: SIZES.md, lineHeight: 16,
  },
  skip: { textAlign: 'center', color: COLORS.textSecondary, marginTop: SIZES.md, fontSize: 14 },
});
