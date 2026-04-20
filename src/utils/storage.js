import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  HABITS: 'habits',
  COMPLETIONS: 'completions',
  LOGS: 'logs',
  USER_PROFILE: 'user_profile',
  IS_PREMIUM: 'is_premium',
  ONBOARDED: 'onboarded',
  WEIGHTS: 'weights',
  MOODS: 'moods',
  ACTIVE_PROGRAM: 'active_program',
  WORKOUT_LOGS: 'workout_logs',
  NOTIFICATION_SETTINGS: 'notification_settings',
  WATER_SETTINGS: 'water_settings',
};

const DEFAULT_NOTIFICATION_SETTINGS = {
  morningMotivation: { enabled: false, time: '08:00', notificationId: null },
  streakAtRisk: { enabled: true, time: '20:00', notificationId: null },
  weeklySummary: { enabled: true, day: 0, time: '09:00', notificationId: null },
  weightReminder: { enabled: false, time: '07:30', notificationId: null },
  moodReminder: { enabled: false, time: '21:00', notificationId: null },
};

const DEFAULT_WATER_SETTINGS = {
  enabled: false,
  intervalHours: 2,
  startHour: 8,
  endHour: 22,
  notificationIds: [],
};

export const storage = {
  async getHabits() {
    const data = await AsyncStorage.getItem(KEYS.HABITS);
    return data ? JSON.parse(data) : [];
  },
  async saveHabits(habits) {
    await AsyncStorage.setItem(KEYS.HABITS, JSON.stringify(habits));
  },

  async getCompletions() {
    const data = await AsyncStorage.getItem(KEYS.COMPLETIONS);
    return data ? JSON.parse(data) : {};
  },
  async saveCompletions(completions) {
    await AsyncStorage.setItem(KEYS.COMPLETIONS, JSON.stringify(completions));
  },

  async getLogs() {
    const data = await AsyncStorage.getItem(KEYS.LOGS);
    return data ? JSON.parse(data) : {};
  },
  async saveLogs(logs) {
    await AsyncStorage.setItem(KEYS.LOGS, JSON.stringify(logs));
  },

  async getWeights() {
    const data = await AsyncStorage.getItem(KEYS.WEIGHTS);
    return data ? JSON.parse(data) : [];
  },
  async saveWeights(weights) {
    await AsyncStorage.setItem(KEYS.WEIGHTS, JSON.stringify(weights));
  },

  async getMoods() {
    const data = await AsyncStorage.getItem(KEYS.MOODS);
    return data ? JSON.parse(data) : [];
  },
  async saveMoods(moods) {
    await AsyncStorage.setItem(KEYS.MOODS, JSON.stringify(moods));
  },

  async getActiveProgram() {
    const data = await AsyncStorage.getItem(KEYS.ACTIVE_PROGRAM);
    return data ? JSON.parse(data) : null;
  },
  async saveActiveProgram(program) {
    await AsyncStorage.setItem(KEYS.ACTIVE_PROGRAM, JSON.stringify(program));
  },

  async getWorkoutLogs() {
    const data = await AsyncStorage.getItem(KEYS.WORKOUT_LOGS);
    return data ? JSON.parse(data) : [];
  },
  async saveWorkoutLogs(logs) {
    await AsyncStorage.setItem(KEYS.WORKOUT_LOGS, JSON.stringify(logs));
  },

  async getNotificationSettings() {
    const data = await AsyncStorage.getItem(KEYS.NOTIFICATION_SETTINGS);
    return data ? { ...DEFAULT_NOTIFICATION_SETTINGS, ...JSON.parse(data) } : DEFAULT_NOTIFICATION_SETTINGS;
  },
  async saveNotificationSettings(settings) {
    await AsyncStorage.setItem(KEYS.NOTIFICATION_SETTINGS, JSON.stringify(settings));
  },

  async getWaterSettings() {
    const data = await AsyncStorage.getItem(KEYS.WATER_SETTINGS);
    return data ? { ...DEFAULT_WATER_SETTINGS, ...JSON.parse(data) } : DEFAULT_WATER_SETTINGS;
  },
  async saveWaterSettings(settings) {
    await AsyncStorage.setItem(KEYS.WATER_SETTINGS, JSON.stringify(settings));
  },

  async getUserProfile() {
    const data = await AsyncStorage.getItem(KEYS.USER_PROFILE);
    return data ? JSON.parse(data) : null;
  },
  async saveUserProfile(profile) {
    await AsyncStorage.setItem(KEYS.USER_PROFILE, JSON.stringify(profile));
  },

  async getIsPremium() {
    const data = await AsyncStorage.getItem(KEYS.IS_PREMIUM);
    return data === 'true';
  },
  async setIsPremium(value) {
    await AsyncStorage.setItem(KEYS.IS_PREMIUM, value ? 'true' : 'false');
  },

  async getOnboarded() {
    const data = await AsyncStorage.getItem(KEYS.ONBOARDED);
    return data === 'true';
  },
  async setOnboarded(value) {
    await AsyncStorage.setItem(KEYS.ONBOARDED, value ? 'true' : 'false');
  },

  async clearAll() {
    await AsyncStorage.clear();
  },
};
