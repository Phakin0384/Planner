/**
 * Mock goal data for the Home screen.
 *
 * Temporary stand-in until the goal-creation flow and Supabase tables exist.
 * The shape mirrors a future `goals` table with a nested `tasks` relation, so
 * swapping to real data should be just:
 *   supabase.from('goals').select('*, tasks(*)')
 * with no component changes.
 */
export const mockGoals = [
  {
    id: 'goal-1',
    system: 'SMART Goals',
    category: 'Financial',
    title: 'I want to Save $5000 by the end of the year',
    tasks: [
      { id: 'task-1-1', title: 'Set up a savings account' },
      { id: 'task-1-2', title: 'Automate daily transfers of $13.70' },
    ],
  },
  {
    id: 'goal-2',
    system: '[Role model] Cristiano Ronaldo',
    category: 'Life Style',
    title: 'Mindset & Lifestyle',
    tasks: [
      { id: 'task-2-1', title: 'Sleep 8 hours every night' },
      { id: 'task-2-2', title: 'No sugar during weekdays' },
      { id: 'task-2-3', title: 'Review goals every morning' },
    ],
  },
  {
    id: 'goal-3',
    system: 'User A',
    category: 'Unknown',
    title: 'Workout routine guarantee loss weigth in 3 days',
    tasks: [
      { id: 'task-3-1', title: '30 min cardio session' },
      { id: 'task-3-2', title: 'Strength training — upper body' },
    ],
  },
  {
    id: 'goal-4',
    system: 'SMART Goals',
    category: 'Fitness',
    title: 'Run 5K race within 3 months',
    tasks: [
      { id: 'task-4-1', title: 'Run 2K without stopping' },
      { id: 'task-4-2', title: 'Join a local running group' },
    ],
  },
];
