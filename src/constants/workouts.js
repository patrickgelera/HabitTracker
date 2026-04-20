export const WORKOUT_PROGRAMS = [
  {
    id: 'beginner_full_body',
    name: 'Beginner Full Body',
    description: 'Perfect for beginners. 3 days a week, full body compound movements.',
    level: 'Beginner',
    daysPerWeek: 3,
    icon: '🌱',
    color: '#4CAF50',
    scheduledDays: [1, 3, 5], // Mon, Wed, Fri
    weeks: 4,
    days: [
      {
        dayLabel: 'Day A',
        exercises: [
          { name: 'Squats', sets: 3, reps: 10, rest: 60 },
          { name: 'Push-ups', sets: 3, reps: 10, rest: 60 },
          { name: 'Dumbbell Rows', sets: 3, reps: 10, rest: 60 },
          { name: 'Plank', sets: 3, duration: 30, rest: 45 },
        ],
      },
      {
        dayLabel: 'Day B',
        exercises: [
          { name: 'Deadlift', sets: 3, reps: 8, rest: 90 },
          { name: 'Overhead Press', sets: 3, reps: 10, rest: 60 },
          { name: 'Lunges', sets: 3, reps: 10, rest: 60 },
          { name: 'Bicycle Crunches', sets: 3, reps: 20, rest: 45 },
        ],
      },
      {
        dayLabel: 'Day C',
        exercises: [
          { name: 'Goblet Squat', sets: 3, reps: 12, rest: 60 },
          { name: 'Dips', sets: 3, reps: 10, rest: 60 },
          { name: 'Pull-ups / Assisted', sets: 3, reps: 8, rest: 90 },
          { name: 'Mountain Climbers', sets: 3, duration: 30, rest: 45 },
        ],
      },
    ],
  },
  {
    id: 'push_pull_legs',
    name: 'Push / Pull / Legs',
    description: 'Classic 6-day split for intermediate lifters focused on hypertrophy.',
    level: 'Intermediate',
    daysPerWeek: 6,
    icon: '💪',
    color: '#FF5722',
    scheduledDays: [1, 2, 3, 4, 5, 6],
    weeks: 8,
    days: [
      {
        dayLabel: 'Push',
        exercises: [
          { name: 'Bench Press', sets: 4, reps: 8, rest: 90 },
          { name: 'Overhead Press', sets: 3, reps: 10, rest: 75 },
          { name: 'Incline Dumbbell Press', sets: 3, reps: 10, rest: 75 },
          { name: 'Lateral Raises', sets: 3, reps: 15, rest: 45 },
          { name: 'Tricep Pushdowns', sets: 3, reps: 12, rest: 45 },
        ],
      },
      {
        dayLabel: 'Pull',
        exercises: [
          { name: 'Barbell Row', sets: 4, reps: 8, rest: 90 },
          { name: 'Pull-ups', sets: 3, reps: 8, rest: 90 },
          { name: 'Face Pulls', sets: 3, reps: 15, rest: 45 },
          { name: 'Bicep Curls', sets: 3, reps: 12, rest: 45 },
          { name: 'Hammer Curls', sets: 3, reps: 12, rest: 45 },
        ],
      },
      {
        dayLabel: 'Legs',
        exercises: [
          { name: 'Squats', sets: 4, reps: 8, rest: 120 },
          { name: 'Romanian Deadlift', sets: 3, reps: 10, rest: 90 },
          { name: 'Leg Press', sets: 3, reps: 12, rest: 75 },
          { name: 'Leg Curls', sets: 3, reps: 12, rest: 60 },
          { name: 'Calf Raises', sets: 4, reps: 15, rest: 45 },
        ],
      },
    ],
  },
  {
    id: 'hiit_cardio',
    name: 'HIIT Cardio',
    description: 'High-intensity intervals to burn fat and boost cardio. 4 days a week.',
    level: 'Intermediate',
    daysPerWeek: 4,
    icon: '🔥',
    color: '#E91E63',
    scheduledDays: [1, 2, 4, 5],
    weeks: 6,
    days: [
      {
        dayLabel: 'HIIT A',
        exercises: [
          { name: 'Jumping Jacks', sets: 4, duration: 40, rest: 20 },
          { name: 'Burpees', sets: 4, duration: 30, rest: 30 },
          { name: 'High Knees', sets: 4, duration: 40, rest: 20 },
          { name: 'Jump Squats', sets: 4, duration: 30, rest: 30 },
          { name: 'Rest', sets: 1, duration: 60, rest: 0 },
        ],
      },
      {
        dayLabel: 'HIIT B',
        exercises: [
          { name: 'Sprint in Place', sets: 6, duration: 20, rest: 10 },
          { name: 'Push-up Burpees', sets: 4, duration: 30, rest: 30 },
          { name: 'Box Jumps / Step Ups', sets: 4, duration: 30, rest: 30 },
          { name: 'Plank Jacks', sets: 4, duration: 30, rest: 30 },
        ],
      },
      {
        dayLabel: 'HIIT C',
        exercises: [
          { name: 'Jump Rope (or imaginary)', sets: 3, duration: 60, rest: 30 },
          { name: 'Mountain Climbers', sets: 4, duration: 40, rest: 20 },
          { name: 'Lunge Jumps', sets: 3, duration: 30, rest: 30 },
          { name: 'Bear Crawls', sets: 3, duration: 30, rest: 30 },
        ],
      },
      {
        dayLabel: 'HIIT D',
        exercises: [
          { name: 'Tabata Squats', sets: 8, duration: 20, rest: 10 },
          { name: 'Tabata Push-ups', sets: 8, duration: 20, rest: 10 },
          { name: 'Tabata High Knees', sets: 8, duration: 20, rest: 10 },
          { name: 'Cool Down Stretch', sets: 1, duration: 120, rest: 0 },
        ],
      },
    ],
  },
  {
    id: 'yoga_flow',
    name: 'Yoga Flow',
    description: 'Daily yoga and stretching for flexibility, balance, and mindfulness.',
    level: 'All levels',
    daysPerWeek: 7,
    icon: '🧘',
    color: '#9C27B0',
    scheduledDays: [0, 1, 2, 3, 4, 5, 6],
    weeks: 4,
    days: [
      {
        dayLabel: 'Morning Flow',
        exercises: [
          { name: 'Child\'s Pose', sets: 1, duration: 60, rest: 0 },
          { name: 'Cat-Cow', sets: 1, duration: 60, rest: 0 },
          { name: 'Downward Dog', sets: 3, duration: 30, rest: 15 },
          { name: 'Warrior I', sets: 2, duration: 45, rest: 15 },
          { name: 'Warrior II', sets: 2, duration: 45, rest: 15 },
          { name: 'Savasana', sets: 1, duration: 120, rest: 0 },
        ],
      },
    ],
  },
];

export const DIFFICULTY_COLORS = {
  Beginner: '#4CAF50',
  Intermediate: '#FF9800',
  Advanced: '#F44336',
  'All levels': '#9C27B0',
};
