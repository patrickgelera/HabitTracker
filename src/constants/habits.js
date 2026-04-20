export const HABIT_CATEGORIES = [
  { id: 'health', label: 'Health', icon: '💪', color: '#4CAF50' },
  { id: 'mindfulness', label: 'Mindfulness', icon: '🧘', color: '#9C27B0' },
  { id: 'fitness', label: 'Fitness', icon: '🏃', color: '#FF5722' },
  { id: 'sleep', label: 'Sleep', icon: '😴', color: '#3F51B5' },
  { id: 'nutrition', label: 'Nutrition', icon: '🥗', color: '#8BC34A' },
  { id: 'learning', label: 'Learning', icon: '📚', color: '#FF9800' },
  { id: 'social', label: 'Social', icon: '👥', color: '#E91E63' },
  { id: 'finance', label: 'Finance', icon: '💰', color: '#607D8B' },
  { id: 'creativity', label: 'Creativity', icon: '🎨', color: '#00BCD4' },
  { id: 'other', label: 'Other', icon: '⭐', color: '#795548' },
];

export const FREQUENCIES = [
  { id: 'daily', label: 'Every day' },
  { id: 'weekdays', label: 'Weekdays only' },
  { id: 'weekends', label: 'Weekends only' },
  { id: 'custom', label: 'Custom days' },
];

export const DAYS = [
  { id: 0, short: 'Su', label: 'Sunday' },
  { id: 1, short: 'Mo', label: 'Monday' },
  { id: 2, short: 'Tu', label: 'Tuesday' },
  { id: 3, short: 'We', label: 'Wednesday' },
  { id: 4, short: 'Th', label: 'Thursday' },
  { id: 5, short: 'Fr', label: 'Friday' },
  { id: 6, short: 'Sa', label: 'Saturday' },
];

export const FREE_HABIT_LIMIT = 3;

export const CATEGORY_CONFIG = {
  health: {
    quote: 'A healthy outside starts from the inside.',
    tips: ['Drink 8 glasses of water', 'Take a 10-min walk', 'Do a quick stretch'],
    metric: { label: 'How do you feel today?', type: 'mood', options: ['😞','😐','🙂','😄','🤩'] },
    color2: '#A5D6A7',
  },
  mindfulness: {
    quote: 'Peace comes from within. Do not seek it without.',
    tips: ['5 min breathing exercise', 'Write 3 things you\'re grateful for', 'Put your phone down for 30 min'],
    metric: { label: 'Stress level today?', type: 'mood', options: ['😰','😟','😐','😌','🧘'] },
    color2: '#CE93D8',
  },
  fitness: {
    quote: 'The body achieves what the mind believes.',
    tips: ['Warm up before working out', 'Track your reps & sets', 'Rest is part of training'],
    metric: { label: 'Workout intensity?', type: 'mood', options: ['🐢','🚶','🏃','🚀','🔥'] },
    color2: '#FFAB91',
  },
  sleep: {
    quote: 'Sleep is the best meditation.',
    tips: ['Sleep before 11pm', 'No screens 30 min before bed', 'Keep a consistent wake-up time'],
    metric: { label: 'Hours slept last night?', type: 'number', options: ['4','5','6','7','8+'] },
    color2: '#9FA8DA',
  },
  nutrition: {
    quote: 'Let food be thy medicine.',
    tips: ['Eat more vegetables', 'Limit processed sugar', 'Don\'t skip breakfast'],
    metric: { label: 'How clean was your diet today?', type: 'mood', options: ['🍔','🍕','🥪','🥗','🥦'] },
    color2: '#C5E1A5',
  },
  learning: {
    quote: 'An investment in knowledge pays the best interest.',
    tips: ['Read 10 pages a day', 'Watch one educational video', 'Summarize what you learned'],
    metric: { label: 'Minutes spent learning?', type: 'number', options: ['10','20','30','45','60+'] },
    color2: '#FFCC80',
  },
  social: {
    quote: 'You are the average of the five people you spend the most time with.',
    tips: ['Call a friend or family member', 'Send a kind message', 'Plan a meetup this week'],
    metric: { label: 'Social energy today?', type: 'mood', options: ['😶','😑','😊','😁','🥳'] },
    color2: '#F48FB1',
  },
  finance: {
    quote: 'Do not save what is left after spending, but spend what is left after saving.',
    tips: ['Log every expense today', 'Skip one impulse purchase', 'Review your monthly budget'],
    metric: { label: 'Did you stick to your budget?', type: 'mood', options: ['❌','😬','😐','👍','💯'] },
    color2: '#B0BEC5',
  },
  creativity: {
    quote: 'Creativity is intelligence having fun.',
    tips: ['Sketch or doodle for 5 min', 'Write without editing for 10 min', 'Try something new today'],
    metric: { label: 'Creative energy today?', type: 'mood', options: ['🪨','😴','🤔','💡','🎨'] },
    color2: '#80DEEA',
  },
  other: {
    quote: 'Small steps every day lead to big results.',
    tips: ['Stay consistent', 'Celebrate small wins', 'Review your progress weekly'],
    metric: { label: 'How did it go today?', type: 'mood', options: ['😞','😐','🙂','😄','🤩'] },
    color2: '#BCAAA4',
  },
};
