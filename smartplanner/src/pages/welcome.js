/**
 * Welcome / Landing Page
 * "Planning Just Got Easier!" hero with LOG IN and OPEN AN ACCOUNT CTAs
 */
export function renderWelcome(navigateTo) {
  return `
    <div class="page active page-enter" id="page-welcome">
      <!-- Hero Section -->
      <div class="welcome-hero">
        <h1 class="heading-display">Planning<br/>Just Got<br/>Easier!</h1>

        <div class="welcome-subtitle-row">
          <!-- Arrow icon -->
          <svg class="arrow-icon" viewBox="0 0 40 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="0" y1="8" x2="36" y2="8" />
            <polyline points="30,2 36,8 30,14" />
          </svg>
          <p class="text-subtitle">Streamline your goals anywhere, anytime with SMART task planning for success.</p>
        </div>
      </div>

      <!-- Divider -->
      <div class="welcome-divider"></div>

      <!-- Buttons -->
      <div class="welcome-buttons">
        <button class="btn btn-outlined" id="btn-login" type="button">Log In</button>
        <button class="btn btn-primary" id="btn-register" type="button">Open an Account</button>
      </div>

      <!-- Carousel Dots -->
      <div class="carousel-dots">
        <button class="carousel-dot-arrow" type="button" aria-label="Previous">
          <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9,2 4,7 9,12" />
          </svg>
        </button>
        <button class="carousel-dot-arrow" type="button" aria-label="Next">
          <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="5,2 10,7 5,12" />
          </svg>
        </button>
      </div>
    </div>
  `;
}

export function initWelcome(navigateTo) {
  const btnLogin = document.getElementById('btn-login');
  const btnRegister = document.getElementById('btn-register');

  btnLogin?.addEventListener('click', () => navigateTo('login'));
  btnRegister?.addEventListener('click', () => navigateTo('register'));
}
