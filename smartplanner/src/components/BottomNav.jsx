/**
 * Bottom Navigation — floating pill bar for the Home screen
 * Calendar is the active tab; the other buttons are stubs until
 * their pages (add goal, analysis, community) are built.
 */
import { useNavigate } from 'react-router-dom';
import { CalendarIcon, PlusCircleIcon, SparkleIcon, PeopleIcon } from './icons';

export default function BottomNav() {
  const navigate = useNavigate();
  return (
    <div className="bottom-nav-wrap">
      <nav className="bottom-nav">
        <button
          className="bottom-nav-btn active"
          type="button"
          aria-label="Calendar"
          onClick={() => navigate('/home')}
        >
          <CalendarIcon />
        </button>
        <button className="bottom-nav-btn" type="button" aria-label="Add goal">
          <PlusCircleIcon />
        </button>
        <button className="bottom-nav-btn" type="button" aria-label="Analysis">
          <SparkleIcon />
        </button>
      </nav>
      <button className="bottom-nav-fab" type="button" aria-label="Community">
        <PeopleIcon />
      </button>
    </div>
  );
}
