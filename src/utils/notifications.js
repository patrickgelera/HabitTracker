import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestPermissions() {
  if (!Device.isDevice) return false;
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

// ─── Habit reminders ─────────────────────────────────────────────────────────

export async function scheduleHabitReminder(habit) {
  if (!habit.reminderTime) return null;
  const [hours, minutes] = habit.reminderTime.split(':').map(Number);
  return Notifications.scheduleNotificationAsync({
    content: {
      title: `${habit.icon} Time for: ${habit.name}`,
      body: "Don't break your streak! Log your habit now.",
      data: { type: 'habit', habitId: habit.id },
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: hours, minute: minutes },
  });
}

export async function cancelHabitReminder(notificationId) {
  if (!notificationId) return;
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

// ─── Workout reminder ─────────────────────────────────────────────────────────

export async function scheduleWorkoutReminder(programName, time, days) {
  const [hours, minutes] = time.split(':').map(Number);
  const ids = await Promise.all(
    days.map((day) =>
      Notifications.scheduleNotificationAsync({
        content: {
          title: `💪 Workout time!`,
          body: `${programName} is scheduled for today. Let's go!`,
          data: { type: 'workout' },
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: day + 1, hour: hours, minute: minutes },
      })
    )
  );
  return ids;
}

export async function cancelWorkoutReminders(ids = []) {
  await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id)));
}

// ─── Water reminders ─────────────────────────────────────────────────────────

export async function scheduleWaterReminders({ intervalHours, startHour, endHour }) {
  const ids = [];
  for (let hour = startHour; hour <= endHour; hour += intervalHours) {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: '💧 Hydration check!',
        body: 'Time to drink a glass of water. Stay hydrated!',
        data: { type: 'water' },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: Math.floor(hour), minute: 0 },
    });
    ids.push(id);
  }
  return ids;
}

export async function cancelWaterReminders(ids = []) {
  await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id)));
}

// ─── App-level reminders ─────────────────────────────────────────────────────

export async function scheduleDailyReminder({ title, body, time, data = {} }) {
  const [hours, minutes] = time.split(':').map(Number);
  return Notifications.scheduleNotificationAsync({
    content: { title, body, data },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: hours, minute: minutes },
  });
}

export async function scheduleWeeklyReminder({ title, body, day, time, data = {} }) {
  const [hours, minutes] = time.split(':').map(Number);
  return Notifications.scheduleNotificationAsync({
    content: { title, body, data },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: day + 1, hour: hours, minute: minutes },
  });
}

export async function cancelNotification(id) {
  if (!id) return;
  await Notifications.cancelScheduledNotificationAsync(id);
}
