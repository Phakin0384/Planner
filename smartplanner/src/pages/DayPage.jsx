/**
 * Day Page — a single day's goals and tasks.
 * Reached by tapping a day on the CalendarPage (route /day/:date).
 * Tasks are computed from recurrence rules; status is read from and written
 * to `task_completions` for this date. A week strip allows quick hops to
 * nearby days without returning to the month view.
 */
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { ChevronLeftIcon } from '../components/icons';
import GoalCard from '../components/GoalCard';
import BottomNav from '../components/BottomNav';
import { ymd, parseYmd, weekOf, taskOccursOn } from '../lib/schedule';

const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function Avatar({ user, onClick }) {
  const avatarUrl = user?.user_metadata?.avatar_url;
  const initial = (user?.user_metadata?.name || user?.email || 'U')
    .charAt(0)
    .toUpperCase();
  return (
    <button
      className="home-avatar"
      type="button"
      aria-label="Settings"
      onClick={onClick}
    >
      {avatarUrl ? <img src={avatarUrl} alt="Your avatar" /> : initial}
    </button>
  );
}

export default function DayPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { date } = useParams();

  const [selectedDate, setSelectedDate] = useState(() =>
    DATE_RE.test(date ?? '') ? parseYmd(date) : new Date()
  );
  const [goals, setGoals] = useState([]);
  const [completions, setCompletions] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const selectedStr = ymd(selectedDate);
  const todayStr = ymd(new Date());
  const isToday = selectedStr === todayStr;

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      const [goalsRes, compRes] = await Promise.all([
        supabase
          .from('goals')
          .select('*, tasks(*)')
          .order('created_at', { ascending: true })
          .order('position', { referencedTable: 'tasks', ascending: true }),
        supabase
          .from('task_completions')
          .select('task_id, status')
          .eq('date', selectedStr),
      ]);

      if (cancelled) return;

      const failure = goalsRes.error || compRes.error;
      if (failure) {
        setError(failure.message);
        setGoals([]);
        setCompletions({});
      } else {
        setGoals(goalsRes.data ?? []);
        const map = {};
        for (const row of compRes.data ?? []) map[row.task_id] = row.status;
        setCompletions(map);
      }
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user?.id, selectedStr]);

  // Optimistically set a task's status for this day, then persist.
  // 'done'/'failed' upsert a completion row; 'pending' deletes it.
  async function handleTaskStatus(taskId, status) {
    const prev = completions[taskId]; // undefined = pending

    setCompletions((map) => {
      const next = { ...map };
      if (status === 'pending') delete next[taskId];
      else next[taskId] = status;
      return next;
    });

    let error;
    if (status === 'pending') {
      ({ error } = await supabase
        .from('task_completions')
        .delete()
        .eq('task_id', taskId)
        .eq('date', selectedStr));
    } else {
      ({ error } = await supabase
        .from('task_completions')
        .upsert(
          { task_id: taskId, date: selectedStr, status },
          { onConflict: 'task_id,date' }
        ));
    }

    if (error) {
      setCompletions((map) => {
        const next = { ...map };
        if (prev === undefined) delete next[taskId];
        else next[taskId] = prev;
        return next;
      });
    }
  }

  const week = weekOf(selectedDate);
  const dateTitle = selectedDate.toLocaleString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const dayGoals = goals
    .map((goal) => ({
      ...goal,
      tasks: goal.tasks
        .filter((task) => taskOccursOn(task, selectedStr))
        .map((task) => ({ ...task, status: completions[task.id] ?? 'pending' })),
    }))
    .filter((goal) => goal.tasks.length > 0);

  const activeGoals = dayGoals.filter((goal) =>
    goal.tasks.some((task) => task.status === 'pending')
  );
  const allCleared = dayGoals.length > 0 && activeGoals.length === 0;
  const nothingScheduled = goals.length > 0 && dayGoals.length === 0;

  return (
    <div className="page active page-enter home-page" id="page-day">
      <header className="home-header">
        <div className="home-header-top">
          <button
            className="icon-btn"
            type="button"
            aria-label="Back to calendar"
            onClick={() => navigate('/home')}
          >
            <ChevronLeftIcon />
          </button>
          <Avatar user={user} onClick={() => navigate('/settings')} />
        </div>

        <div className="home-month-row">
          <h1 className="day-title">{dateTitle}</h1>
          {!isToday && (
            <button
              className="home-today-btn"
              type="button"
              onClick={() => setSelectedDate(new Date())}
            >
              Today
            </button>
          )}
        </div>

        <div className="week-strip">
          {DAY_LETTERS.map((letter, i) => (
            <span className="week-day-letter" key={`letter-${i}`}>
              {letter}
            </span>
          ))}
          {week.map((d) => {
            const ds = ymd(d);
            const classes = ['week-day-num'];
            if (ds === selectedStr) classes.push('selected');
            if (ds === todayStr) classes.push('today');
            return (
              <button
                className={classes.join(' ')}
                key={ds}
                type="button"
                onClick={() => setSelectedDate(d)}
              >
                {d.getDate()}
              </button>
            );
          })}
        </div>
      </header>

      <main className="home-body stagger-children">
        {loading && <p className="home-status">Loading your goals…</p>}

        {!loading && error && (
          <p className="home-status home-status-error">
            Couldn&rsquo;t load goals: {error}
          </p>
        )}

        {!loading && !error && goals.length === 0 && (
          <p className="home-status">
            No goals yet. Create one to get started!
          </p>
        )}

        {!loading && !error && nothingScheduled && (
          <p className="home-status">Nothing scheduled for this day.</p>
        )}

        {!loading && !error && allCleared && (
          <p className="home-status">
            🌱 All done for this day! Every goal is cleared.
          </p>
        )}

        {!loading &&
          !error &&
          activeGoals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} onTaskStatus={handleTaskStatus} />
          ))}
      </main>

      <BottomNav />
    </div>
  );
}
