/**
 * Settings Page — theme, account, and sign-out.
 * Reached by tapping the avatar in the Calendar/Day header.
 */
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  ChevronLeftIcon,
  SunIcon,
  MoonIcon,
  LogOutIcon,
  BellIcon,
  UserIcon,
  ShieldIcon,
  AccessibilityIcon,
} from '../components/icons';

/** A row for a setting that isn't built yet — shown honestly, not as a live control. */
function SoonRow({ icon, label }) {
  return (
    <div className="settings-row">
      <span className="settings-row-label">
        {icon}
        {label}
      </span>
      <span className="settings-badge-soon">Soon</span>
    </div>
  );
}

function Avatar({ user }) {
  const avatarUrl = user?.user_metadata?.avatar_url;
  if (avatarUrl) {
    return (
      <div className="home-avatar settings-avatar-lg">
        <img src={avatarUrl} alt="Your avatar" />
      </div>
    );
  }
  const initial = (user?.user_metadata?.name || user?.email || 'U')
    .charAt(0)
    .toUpperCase();
  return <div className="home-avatar settings-avatar-lg">{initial}</div>;
}

export default function SettingsPage() {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const displayName = user?.user_metadata?.name || 'Your Account';

  async function handleSignOut() {
    await signOut();
    navigate('/login', { replace: true });
  }

  return (
    <div className="page active page-enter home-page" id="page-settings">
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
        </div>
        <div className="home-month-row">
          <h1 className="day-title">Settings</h1>
        </div>
      </header>

      <main className="settings-body">
        <div className="settings-profile">
          <Avatar user={user} />
          <div className="settings-profile-info">
            <p className="settings-profile-name">{displayName}</p>
            <p className="settings-profile-email">{user?.email}</p>
          </div>
        </div>

        <section className="settings-section">
          <h2 className="settings-section-title">Appearance</h2>
          <div className="settings-card">
            <div className="settings-row">
              <span className="settings-row-label">Theme</span>
              <button
                className="theme-switch"
                type="button"
                role="switch"
                aria-checked={theme === 'dark'}
                aria-label={
                  theme === 'dark'
                    ? 'Switch to light theme'
                    : 'Switch to dark theme'
                }
                onClick={toggleTheme}
              >
                <span className={`theme-switch-option ${theme === 'light' ? 'active' : ''}`}>
                  <SunIcon />
                </span>
                <span className={`theme-switch-option ${theme === 'dark' ? 'active' : ''}`}>
                  <MoonIcon />
                </span>
              </button>
            </div>
          </div>
        </section>

        <section className="settings-section">
          <h2 className="settings-section-title">Notifications</h2>
          <div className="settings-card">
            <SoonRow icon={<BellIcon className="settings-row-icon" />} label="Push Notifications" />
          </div>
        </section>

        <section className="settings-section">
          <h2 className="settings-section-title">Account</h2>
          <div className="settings-card">
            <SoonRow icon={<UserIcon className="settings-row-icon" />} label="Edit Profile" />
            <button className="settings-row settings-row-btn danger" type="button" onClick={handleSignOut}>
              <span className="settings-row-label">
                <LogOutIcon className="settings-row-icon" />
                Sign Out
              </span>
            </button>
          </div>
        </section>

        <section className="settings-section">
          <h2 className="settings-section-title">Security &amp; Privacy</h2>
          <div className="settings-card">
            <SoonRow icon={<ShieldIcon className="settings-row-icon" />} label="Change Password" />
            <SoonRow icon={<ShieldIcon className="settings-row-icon" />} label="Connected Accounts" />
          </div>
        </section>

        <section className="settings-section">
          <h2 className="settings-section-title">Accessibility</h2>
          <div className="settings-card">
            <SoonRow icon={<AccessibilityIcon className="settings-row-icon" />} label="Reduce Motion" />
            <SoonRow icon={<AccessibilityIcon className="settings-row-icon" />} label="Text Size" />
            <SoonRow icon={<AccessibilityIcon className="settings-row-icon" />} label="High Contrast" />
          </div>
        </section>
      </main>
    </div>
  );
}
