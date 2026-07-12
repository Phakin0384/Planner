/**
 * Welcome Page — Landing / Hero
 * "Planning Just Got Easier!" with Log In and Open an Account CTAs
 */
import { useNavigate } from 'react-router-dom';
import { ArrowIcon } from '../components/icons';

export default function WelcomePage() {
  const navigate = useNavigate();

  return (
    <div className="page active page-enter" id="page-welcome">
      {/* Hero Section */}
      <div className="welcome-hero">
        <h1 className="heading-display">
          Planning<br />Just Got<br />Easier!
        </h1>

        <div className="welcome-subtitle-row">
          <ArrowIcon />
          <p className="text-subtitle">
            Streamline your goals anywhere, anytime with SMART task planning for success.
          </p>
        </div>
      </div>

      {/* Divider */}
      <div className="welcome-divider"></div>

      {/* Buttons */}
      <div className="welcome-buttons">
        <button
          className="btn btn-outlined"
          id="btn-login"
          type="button"
          onClick={() => navigate('/login')}
        >
          Log In
        </button>
        <button
          className="btn btn-primary"
          id="btn-register"
          type="button"
          onClick={() => navigate('/register')}
        >
          Open an Account
        </button>
      </div>

      {/* Carousel Dots */}
      <div className="carousel-dots">
        <button className="carousel-dot-arrow" type="button" aria-label="Previous">
          <svg
            viewBox="0 0 14 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="9,2 4,7 9,12" />
          </svg>
        </button>
        <button className="carousel-dot-arrow" type="button" aria-label="Next">
          <svg
            viewBox="0 0 14 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="5,2 10,7 5,12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
