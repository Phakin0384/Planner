/**
 * Calendar Page — Main Screen
 * A month grid (Google-Calendar style). Each day shows a status dot when it
 * has scheduled tasks; tapping a day opens that day's goals and tasks.
 */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { supabase } from '../lib/supabase';
import {
  SunIcon,
  MoonIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '../components/icons';
import BottomNav from '../components/BottomNav';
import { ymd, taskOccursOn, monthGrid, addMonths } from '../lib/schedule';

const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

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

export default function CalendarPage() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [viewMonth, setViewMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );
  const [goals, setGoals] = useState([]);
  // 'YYYY-MM-DD' -> { task_id: 'done' | 'failed' } for the visible range.
  const [completionsByDate, setCompletionsByDate] = useState({});
  const [error, setError] = useState(null);

  const grid = monthGrid(viewMonth);
  const rangeStart = ymd(grid[0]);
  const rangeEnd = ymd(grid[grid.length - 1]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setError(null);
      const [goalsRes, compRes] = await Promise.all([
        supabase.from('goals').select('*, tasks(*)'),
        supabase
          .from('task_completions')
          .select('task_id, date, status')
          .gte('date', rangeStart)
          .lte('date', rangeEnd),
      ]);

      if (cancelled) return;

      const failure = goalsRes.error || compRes.error;
      if (failure) {
        setError(failure.message);
        return;
      }

      setGoals(goalsRes.data ?? []);
      const byDate = {};
      for (const row of compRes.data ?? []) {
        (byDate[row.date] ??= {})[row.task_id] = row.status;
      }
      setCompletionsByDate(byDate);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user?.id, rangeStart, rangeEnd]);

  const allTasks = goals.flatMap((goal) => goal.tasks);

  // Overall status of a day: green (all done), red (any failed),
  // muted (tasks remain pending), or none (nothing scheduled).
  function dayStatus(dateStr) {
    const occurring = allTasks.filter((task) => taskOccursOn(task, dateStr));
    if (occurring.length === 0) return null;
    const comp = completionsByDate[dateStr] ?? {};
    const anyFailed = occurring.some((task) => comp[task.id] === 'failed');
    const allResolved = occurring.every((task) => comp[task.id]);
    if (allResolved && !anyFailed) return 'done';
    if (anyFailed) return 'failed';
    return 'pending';
  }

  const todayStr = ymd(new Date());
  const monthLabel = viewMonth.toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const viewingCurrentMonth =
    viewMonth.getFullYear() === new Date().getFullYear() &&
    viewMonth.getMonth() === new Date().getMonth();

  return (
    <div className="page active page-enter home-page" id="page-calendar">
      <header className="home-header">
        <div className="home-header-top">
          <button
            className="icon-btn"
            type="button"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
          <Avatar user={user} onClick={() => navigate('/settings')} />
        </div>

        <div className="cal-month-nav">
          <button
            className="icon-btn"
            type="button"
            aria-label="Previous month"
            onClick={() => setViewMonth((m) => addMonths(m, -1))}
          >
            <ChevronLeftIcon />
          </button>
          <h1 className="cal-month-label">{monthLabel}</h1>
          <button
            className="icon-btn"
            type="button"
            aria-label="Next month"
            onClick={() => setViewMonth((m) => addMonths(m, 1))}
          >
            <ChevronRightIcon />
          </button>
        </div>

        {!viewingCurrentMonth && (
          <div className="cal-today-row">
            <button
              className="home-today-btn"
              type="button"
              onClick={() =>
                setViewMonth(
                  new Date(new Date().getFullYear(), new Date().getMonth(), 1)
                )
              }
            >
              Today
            </button>
          </div>
        )}
      </header>

      <main className="cal-body">
        {error && (
          <p className="home-status home-status-error">
            Couldn&rsquo;t load calendar: {error}
          </p>
        )}

        <div className="cal-weekday-row">
          {DAY_LETTERS.map((letter, i) => (
            <span className="cal-weekday" key={`wd-${i}`}>
              {letter}
            </span>
          ))}
        </div>

        <div className="cal-grid">
          {grid.map((d) => {
            const ds = ymd(d);
            const inMonth = d.getMonth() === viewMonth.getMonth();
            const status = dayStatus(ds);
            const classes = ['cal-cell'];
            if (!inMonth) classes.push('outside');
            if (ds === todayStr) classes.push('today');
            return (
              <button
                className={classes.join(' ')}
                key={ds}
                type="button"
                onClick={() => navigate(`/day/${ds}`)}
              >
                <span className="cal-cell-num">{d.getDate()}</span>
                {status && <span className={`cal-dot ${status}`} />}
              </button>
            );
          })}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
