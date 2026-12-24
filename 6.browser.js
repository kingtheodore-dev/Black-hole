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
 * Toggles application theme mode ('dark' <-> 'light').
 */
function toggleThemeMode() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  const target = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', target);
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
