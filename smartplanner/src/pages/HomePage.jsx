/**
 * Home Page — Main Dashboard
 * Dark header with quote, month title, and current-week strip;
 * expandable goal cards below; floating bottom navigation.
 */
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { MenuIcon } from '../components/icons';
import GoalCard from '../components/GoalCard';
import BottomNav from '../components/BottomNav';

const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/** The 7 days of the current week, Sunday first */
function currentWeek() {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - today.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

function Avatar({ user }) {
  const avatarUrl = user?.user_metadata?.avatar_url;
  if (avatarUrl) {
    return (
      <div className="home-avatar">
        <img src={avatarUrl} alt="Your avatar" />
      </div>
    );
  }
  const initial = (user?.user_metadata?.name || user?.email || 'U')
    .charAt(0)
    .toUpperCase();
  return <div className="home-avatar">{initial}</div>;
}

export default function HomePage() {
  const { user } = useAuth();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadGoals() {
      setLoading(true);
      setError(null);

      // RLS scopes this to the current user automatically.
      // Nested tasks(*) mirrors the mockGoals shape GoalCard expects.
      const { data, error } = await supabase
        .from('goals')
        .select('*, tasks(*)')
        .order('created_at', { ascending: true })
        .order('position', { referencedTable: 'tasks', ascending: true });

      if (cancelled) return;

      if (error) {
        setError(error.message);
        setGoals([]);
      } else {
        setGoals(data ?? []);
      }
      setLoading(false);
    }

    loadGoals();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const today = new Date();
  const week = currentWeek();
  const monthTitle = today.toLocaleString('en-US', { month: 'long' }).toUpperCase();

  return (
    <div className="page active page-enter home-page" id="page-home">
      {/* Header */}
      <header className="home-header">
        <div className="home-header-top">
          <button className="icon-btn" type="button" aria-label="Menu">
            <MenuIcon />
          </button>
          <Avatar user={user} />
        </div>

        <p className="home-quote">&ldquo; Start today, conquer tomorrow &rdquo;</p>
        <h1 className="home-month">{monthTitle}</h1>

        <div className="week-strip">
          {DAY_LETTERS.map((letter, i) => (
            <span className="week-day-letter" key={`letter-${i}`}>
              {letter}
            </span>
          ))}
          {week.map((d) => (
            <span
              className={`week-day-num${
                d.toDateString() === today.toDateString() ? ' today' : ''
              }`}
              key={d.toISOString()}
            >
              {d.getDate()}
            </span>
          ))}
        </div>
      </header>

      {/* Goal cards */}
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

        {!loading &&
          !error &&
          goals.map((goal) => <GoalCard key={goal.id} goal={goal} />)}
      </main>

      <BottomNav />
    </div>
  );
}
