/* =========================================================================
 * PART 6: CLIENT-SIDE VIEW ROUTER & UI STATE MANAGEMENT
 * ========================================================================= */

/**
 * View Router & Navigation Engine
 * Handles view transitions, active panel management, and scroll resetting.
 */
function showView(viewId) {
  clearAsciiTimers();
  stopDirectAudio();

  // Gate full profile editor behind authentication or registration
  if (viewId === 'editor' && (typeof activeSessionUsername === 'undefined' || !activeSessionUsername)) {
    viewId = 'settings';
  }

  document.querySelectorAll('.view-panel').forEach(el => {
    el.classList.remove('active');
  });

  const target = document.getElementById('view-' + viewId);
  if (target) {
    target.classList.add('active');
    window.scrollTo(0, 0);
  }

  if (viewId === 'settings') {
    renderSettingsSessionState();
  } else if (viewId === 'search') {
    handleSearch();
  }
}

/**
Renders the Settings view based on authentication state:
unauthenticated users only see Log In or Create New Space;
authenticated/registered users see Space Controls, Profile Editor access, and backups.
 */
function renderSettingsSessionState() {
  const authGate = document.getElementById('authGateSection');
  const authSettings = document.getElementById('authenticatedSettingsSection');
  const sessionStatus = document.getElementById('sessionStatus');
  const isLoggedIn = typeof activeSessionUsername !== 'undefined' && Boolean(activeSessionUsername);

  if (authGate) {
    authGate.style.display = isLoggedIn ? 'none' : 'block';
  }
  if (authSettings) {
    authSettings.style.display = isLoggedIn ? 'block' : 'none';
  }
  if (sessionStatus) {
    sessionStatus.textContent = isLoggedIn
      ? 'Signed in as @' + activeSessionUsername
      : 'Not signed in. Log in or create a new space to edit your profile.';
  }
}

/**
Logs out the active space session and returns to the auth gate.
 */
function logoutSpace() {
  if (typeof activeSessionUsername !== 'undefined') {
    activeSessionUsername = null;
  }
  showView('settings');
}

/**
 * Navigates to home (active session user or first available user space).
 */
function goHome() {
  const keys = Object.keys(usersDb);
  if (activeSessionUsername && usersDb[activeSessionUsername]) {
    renderProfileSpace(activeSessionUsername);
  } else if (keys.length > 0) {
    renderProfileSpace(keys[0]);
  } else {
    showView('settings');
  }
}

/**
Toggles application theme mode ('dark' <-> 'light') and persists the choice.
 */
function toggleThemeMode() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  const target = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', target);
  try {
    localStorage.setItem('theme', target);
  } catch (e) {
    // Ignore storage errors (e.g. private browsing restrictions)
  }
  return target;
}

/**
 * HTML Escaping Utility for safe UI rendering.
 */
function escapeHtml(str) {
  return (str || '').replace(/[&<>"']/g, m => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  }[m]));
}


// Expose router and UI utilities on window
window.showView = showView;
window.renderSettingsSessionState = renderSettingsSessionState;
window.logoutSpace = logoutSpace;
window.goHome = goHome;
window.toggleThemeMode = toggleThemeMode;
window.escapeHtml = escapeHtml;

