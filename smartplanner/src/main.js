/**
 * Planner — Main Router
 * Hash-based routing between Welcome, Register, and Login pages
 * Integrates with Supabase Auth for session management
 */

import './index.css';
import { supabase } from './lib/supabase.js';
import { renderWelcome, initWelcome } from './pages/welcome.js';
import { renderRegister, initRegister } from './pages/register.js';
import { renderLogin, initLogin } from './pages/login.js';

const app = document.getElementById('app');

/** Map route names to render/init functions */
const routes = {
  welcome: { render: renderWelcome, init: initWelcome },
  register: { render: renderRegister, init: initRegister },
  login: { render: renderLogin, init: initLogin },
};

/** Navigate to a page with fade transition */
function navigateTo(pageName) {
  if (!routes[pageName]) return;

  // Update hash without triggering hashchange re-render
  window._skipHashChange = true;
  window.location.hash = pageName;

  // Animate out current page
  const currentPage = app.querySelector('.page');
  if (currentPage) {
    currentPage.classList.remove('page-enter');
    currentPage.classList.add('page-exit');

    currentPage.addEventListener('animationend', () => {
      renderPage(pageName);
    }, { once: true });
  } else {
    renderPage(pageName);
  }
}

/** Render a page into the app container */
function renderPage(pageName) {
  const route = routes[pageName];
  if (!route) return;

  app.innerHTML = route.render(navigateTo);
  route.init(navigateTo);

  // Scroll to top
  window.scrollTo(0, 0);
}

/** Read the current hash or default to 'welcome' */
function getRouteFromHash() {
  const hash = window.location.hash.replace('#', '');
  return routes[hash] ? hash : 'welcome';
}

// Handle browser back/forward
window.addEventListener('hashchange', () => {
  if (window._skipHashChange) {
    window._skipHashChange = false;
    return;
  }
  const page = getRouteFromHash();
  renderPage(page);
});

// Listen for auth state changes (login/logout)
supabase.auth.onAuthStateChange((event, session) => {
  console.log('Auth state changed:', event, session?.user?.email);
});

// Check for existing session on app load, then render
async function init() {
  const { data: { session } } = await supabase.auth.getSession();

  if (session) {
    // User is already logged in — for now, go to welcome (dashboard coming soon)
    console.log('User already logged in:', session.user.email);
    renderPage(getRouteFromHash());
  } else {
    renderPage(getRouteFromHash());
  }
}

init();

