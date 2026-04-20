import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text } from 'react-native';
import { COLORS } from '../constants/theme';

import DashboardScreen from '../screens/DashboardScreen';
import WorkoutPlansScreen from '../screens/WorkoutPlansScreen';
import InsightsScreen from '../screens/InsightsScreen';
import ProfileScreen from '../screens/ProfileScreen';

import AddHabitScreen from '../screens/AddHabitScreen';
import HabitDetailScreen from '../screens/HabitDetailScreen';
import PaywallScreen from '../screens/PaywallScreen';
import ActiveWorkoutScreen from '../screens/ActiveWorkoutScreen';
import WeightTrackerScreen from '../screens/WeightTrackerScreen';
import MoodJournalScreen from '../screens/MoodJournalScreen';
import NotificationSettingsScreen from '../screens/NotificationSettingsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TAB_ICONS = { Today: '🏠', Workouts: '💪', Insights: '📈', Profile: '👤' };

function Tabs({ onLogout }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused }) => (
          <Text style={{ fontSize: focused ? 24 : 20, opacity: focused ? 1 : 0.45 }}>
            {TAB_ICONS[route.name]}
          </Text>
        ),
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: { backgroundColor: COLORS.card, borderTopColor: COLORS.border, paddingBottom: 6, height: 62 },
      })}
    >
      <Tab.Screen name="Today" component={DashboardScreen} />
      <Tab.Screen name="Workouts" component={WorkoutPlansScreen} />
      <Tab.Screen name="Insights" component={InsightsScreen} />
      <Tab.Screen name="Profile" children={(props) => <ProfileScreen {...props} onLogout={onLogout} />} />
    </Tab.Navigator>
  );
}

export default function AppNavigator({ onLogout }) {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Main" children={(props) => <Tabs {...props} onLogout={onLogout} />} />
        <Stack.Screen name="AddHabit" component={AddHabitScreen} options={{ presentation: 'modal', headerShown: true, title: 'Habit', headerBackTitle: 'Back' }} />
        <Stack.Screen name="HabitDetail" component={HabitDetailScreen} options={{ headerShown: true, title: '', headerBackTitle: 'Back' }} />
        <Stack.Screen name="Paywall" component={PaywallScreen} options={{ presentation: 'modal', headerShown: true, title: 'Premium', headerBackTitle: 'Close' }} />
        <Stack.Screen name="ActiveWorkout" component={ActiveWorkoutScreen} options={{ headerShown: true, title: 'Workout', headerBackTitle: 'Back' }} />
        <Stack.Screen name="WeightTracker" component={WeightTrackerScreen} options={{ headerShown: true, title: '', headerBackTitle: 'Back' }} />
        <Stack.Screen name="MoodJournal" component={MoodJournalScreen} options={{ headerShown: true, title: '', headerBackTitle: 'Back' }} />
        <Stack.Screen name="NotificationSettings" component={NotificationSettingsScreen} options={{ headerShown: true, title: 'Notifications', headerBackTitle: 'Back' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
