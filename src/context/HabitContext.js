import React, { createContext, useContext, useEffect, useReducer } from 'react';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';
import { storage } from '../utils/storage';
import { toggleCompletion, getTodayKey } from '../utils/habitUtils';
import { scheduleHabitReminder, cancelHabitReminder, requestPermissions } from '../utils/notifications';

const HabitContext = createContext(null);

const initialState = {
  habits: [],
  completions: {},
  logs: {},
  isPremium: false,
  userProfile: null,
  loading: true,
};

function reducer(state, action) {
  switch (action.type) {
    case 'INIT':
      return { ...state, ...action.payload, loading: false };
    case 'ADD_HABIT':
      return { ...state, habits: [...state.habits, action.payload] };
    case 'UPDATE_HABIT':
      return {
        ...state,
        habits: state.habits.map((h) => (h.id === action.payload.id ? action.payload : h)),
      };
    case 'DELETE_HABIT':
      return { ...state, habits: state.habits.filter((h) => h.id !== action.payload) };
    case 'TOGGLE_COMPLETION':
      return { ...state, completions: toggleCompletion(action.payload, state.completions) };
    case 'SAVE_LOG': {
      const { habitId, data } = action.payload;
      const key = getTodayKey();
      const updatedLogs = {
        ...state.logs,
        [key]: { ...state.logs[key], [habitId]: data },
      };
      // Auto-complete the habit when a log is saved
      const alreadyDone = state.completions[key]?.includes(habitId);
      const updatedCompletions = alreadyDone
        ? state.completions
        : toggleCompletion(habitId, state.completions);
      return { ...state, logs: updatedLogs, completions: updatedCompletions };
    }
    case 'SET_PREMIUM':
      return { ...state, isPremium: action.payload };
    case 'SET_PROFILE':
      return { ...state, userProfile: action.payload };
    default:
      return state;
  }
}

export function HabitProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    (async () => {
      const [habits, completions, logs, isPremium, userProfile] = await Promise.all([
        storage.getHabits(),
        storage.getCompletions(),
        storage.getLogs(),
        storage.getIsPremium(),
        storage.getUserProfile(),
      ]);
      dispatch({ type: 'INIT', payload: { habits, completions, logs, isPremium, userProfile } });
    })();
  }, []);

  useEffect(() => { if (!state.loading) storage.saveHabits(state.habits); }, [state.habits]);
  useEffect(() => { if (!state.loading) storage.saveCompletions(state.completions); }, [state.completions]);
  useEffect(() => { if (!state.loading) storage.saveLogs(state.logs); }, [state.logs]);

  const addHabit = async (habitData) => {
    const habit = { ...habitData, id: uuidv4(), createdAt: new Date().toISOString() };
    if (habit.reminderTime) {
      await requestPermissions();
      const notificationId = await scheduleHabitReminder(habit);
      habit.notificationId = notificationId;
    }
    dispatch({ type: 'ADD_HABIT', payload: habit });
  };

  const updateHabit = async (habit) => {
    // Cancel old notification if exists
    if (habit.notificationId) await cancelHabitReminder(habit.notificationId);
    let updatedHabit = { ...habit, notificationId: null };
    if (habit.reminderTime) {
      await requestPermissions();
      const notificationId = await scheduleHabitReminder(habit);
      updatedHabit.notificationId = notificationId;
    }
    dispatch({ type: 'UPDATE_HABIT', payload: updatedHabit });
  };

  const deleteHabit = async (id) => {
    const habit = state.habits.find((h) => h.id === id);
    if (habit?.notificationId) await cancelHabitReminder(habit.notificationId);
    dispatch({ type: 'DELETE_HABIT', payload: id });
  };
  const toggleHabit = (id) => dispatch({ type: 'TOGGLE_COMPLETION', payload: id });

  const saveLog = (habitId, data) => dispatch({ type: 'SAVE_LOG', payload: { habitId, data } });

  const getTodayLog = (habitId) => {
    const key = getTodayKey();
    return state.logs[key]?.[habitId] ?? null;
  };

  const setProfile = async (profile) => {
    await storage.saveUserProfile(profile);
    dispatch({ type: 'SET_PROFILE', payload: profile });
  };

  const setPremium = async (value) => {
    await storage.setIsPremium(value);
    dispatch({ type: 'SET_PREMIUM', payload: value });
  };

  return (
    <HabitContext.Provider value={{ ...state, addHabit, updateHabit, deleteHabit, toggleHabit, saveLog, getTodayLog, setProfile, setPremium }}>
      {children}
    </HabitContext.Provider>
  );
}

export const useHabits = () => {
  const ctx = useContext(HabitContext);
  if (!ctx) throw new Error('useHabits must be used within HabitProvider');
  return ctx;
};
