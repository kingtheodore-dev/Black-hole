
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>persona.cs</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Space+Grotesk:wght@400;500;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-primary: #0a0c10;
      --bg-surface: #12161f;
      --bg-surface-elevated: #1a202c;
      --border-subtle: #242c3d;
      --border-focus: #3b82f6;
      --text-main: #f1f5f9;
      --text-muted: #94a3b8;
      --accent: #38bdf8;
      --accent-hover: #0ea5e9;
      --danger: #ef4444;
      --danger-hover: #dc2626;
      --font-mono: 'JetBrains Mono', monospace;
      --font-sans: 'Space Grotesk', sans-serif;
      --card-radius: 12px;
      --transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }

    [data-theme="light"] {
      --bg-primary: #f8fafc;
      --bg-surface: #ffffff;
      --bg-surface-elevated: #f1f5f9;
      --border-subtle: #e2e8f0;
      --border-focus: #2563eb;
      --text-main: #0f172a;
      --text-muted: #64748b;
      --accent: #0284c7;
      --accent-hover: #0369a1;
      --danger: #e11d48;
      --danger-hover: #be123c;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      background-color: var(--bg-primary);
      color: var(--text-main);
      font-family: var(--font-sans);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      overflow-x: hidden;
      transition: background-color 0.25s ease, color 0.25s ease;
    }

    /* Top Navigation Bar */
    header.topbar {
      height: 56px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 1.5rem;
      border-bottom: 1px solid var(--border-subtle);
      background: var(--bg-surface);
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .brand-logo {
      font-family: var(--font-mono);
      font-weight: 700;
      font-size: 1.1rem;
      letter-spacing: -0.5px;
      cursor: pointer;
      color: var(--accent);
      user-select: none;
    }

    .nav-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .btn {
      font-family: var(--font-mono);
      font-size: 0.825rem;
      padding: 0.45rem 0.85rem;
      border-radius: 6px;
      border: 1px solid var(--border-subtle);
      background: var(--bg-surface-elevated);
      color: var(--text-main);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      transition: var(--transition);
      text-decoration: none;
      line-height: 1;
    }

    .btn:hover {
      border-color: var(--accent);
      color: var(--accent);
    }

    .btn-primary {
      background: var(--accent);
      border-color: var(--accent);
      color: #000000;
      font-weight: 700;
    }

    .btn-primary:hover {
      background: var(--accent-hover);
      border-color: var(--accent-hover);
      color: #000000;
    }

    .btn-danger {
      background: transparent;
      border-color: var(--danger);
      color: var(--danger);
    }

    .btn-danger:hover {
      background: var(--danger);
      color: #ffffff;
    }

    .btn-icon-compact {
      padding: 0.35rem 0.6rem;
      font-size: 0.75rem;
      height: 28px;
    }

    /* Main Container & Routing Views */
    main#app {
      flex: 1;
      width: 100%;
      position: relative;
      display: flex;
      flex-direction: column;
    }

    .view-panel {
      display: none;
      width: 100%;
      max-width: 680px;
      margin: 2rem auto;
      padding: 0 1rem;
    }

    .view-panel.active {
      display: block;
    }

    /* Profile Experience View */
    #view-profile {
      padding: 0;
      margin: 0;
      max-width: 100%;
      position: relative;
    }

    #asciiBgStage {
      width: 100%;
      height: 380px;
      overflow: hidden;
      position: relative;
      background: #000000;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    #asciiCanvas {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .profile-card-wrapper {
      max-width: 640px;
      margin: -60px auto 4rem auto;
      padding: 0 1.25rem;
      position: relative;
      z-index: 20;
    }

    .profile-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--card-radius);
      padding: 1.75rem;
      box-shadow: 0 20px 40px rgba(0,0,0,0.3);
    }

    .profile-identity-row {
      display: flex;
      align-items: center;
      gap: 1.25rem;
      margin-bottom: 1.25rem;
    }

    .avatar-circular {
      width: 84px;
      height: 84px;
      border-radius: 50%;
      border: 3px solid var(--bg-surface);
      box-shadow: 0 0 0 1px var(--border-subtle);
      object-fit: cover;
      background: var(--bg-surface-elevated);
      flex-shrink: 0;
    }

    .name-audio-group {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      min-width: 0;
    }

    .title-line {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      flex-wrap: wrap;
    }

    .display-name {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--text-main);
      letter-spacing: -0.5px;
      line-height: 1.1;
      word-break: break-word;
    }

    .username-handle {
      font-family: var(--font-mono);
      font-size: 0.85rem;
      color: var(--accent);
    }

    .bio-text {
      font-size: 0.95rem;
      line-height: 1.6;
      color: var(--text-muted);
      white-space: pre-wrap;
      word-break: break-word;
      margin-bottom: 1.5rem;
    }

    /* Embedded Audio Frame */
    .embedded-player-container {
      margin-bottom: 1.5rem;
      border-radius: 8px;
      overflow: hidden;
      background: var(--bg-surface-elevated);
    }

    .embedded-player-container iframe {
      width: 100%;
      height: 80px;
      border: 0;
      display: block;
    }

    /* Link Stack */
    .links-stack {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .profile-link-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0.85rem 1.25rem;
      background: var(--bg-surface-elevated);
      border: 1px solid var(--border-subtle);
      color: var(--text-main);
      text-decoration: none;
      font-family: var(--font-mono);
      font-size: 0.9rem;
      font-weight: 500;
      border-radius: 8px;
      transition: var(--transition);
      cursor: pointer;
      text-align: center;
    }

    .profile-link-btn:hover {
      border-color: var(--accent);
      background: var(--bg-primary);
      transform: translateY(-2px);
    }

    /* Form and Configuration Layouts */
    .panel-box {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--card-radius);
      padding: 2rem;
    }

    .panel-header {
      margin-bottom: 1.5rem;
      border-bottom: 1px solid var(--border-subtle);
      padding-bottom: 0.75rem;
    }

    .panel-header h2 {
      font-size: 1.35rem;
      font-weight: 700;
      color: var(--text-main);
    }

    .panel-header p {
      font-size: 0.85rem;
      color: var(--text-muted);
      margin-top: 0.25rem;
      font-family: var(--font-mono);
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      margin-bottom: 1.25rem;
    }

    .form-group label {
      font-family: var(--font-mono);
      font-size: 0.8rem;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .form-control {
      background: var(--bg-primary);
      border: 1px solid var(--border-subtle);
      border-radius: 6px;
      padding: 0.65rem 0.85rem;
      color: var(--text-main);
      font-family: inherit;
      font-size: 0.9rem;
      transition: var(--transition);
      width: 100%;
    }

    .form-control:focus {
      outline: none;
      border-color: var(--border-focus);
    }

    textarea.form-control {
      min-height: 90px;
      resize: vertical;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    .btn-row {
      display: flex;
      gap: 0.75rem;
      margin-top: 1.5rem;
      flex-wrap: wrap;
    }

    .status-msg {
      font-family: var(--font-mono);
      font-size: 0.8rem;
      margin-top: 0.75rem;
      min-height: 1.2rem;
    }

    .status-msg.error { color: var(--danger); }
    .status-msg.success { color: #10b981; }

    /* Custom Links Builder Rows */
    .link-builder-row {
      display: grid;
      grid-template-columns: 1fr 2fr auto;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
      align-items: center;
    }

    /* Search Results Directory */
    .search-result-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.75rem 1rem;
      background: var(--bg-surface-elevated);
      border: 1px solid var(--border-subtle);
      border-radius: 8px;
      margin-bottom: 0.5rem;
      cursor: pointer;
      transition: var(--transition);
    }

    .search-result-item:hover {
      border-color: var(--accent);
    }

    .search-identity {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .search-avatar {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      object-fit: cover;
      background: var(--bg-primary);
    }

    .empty-state {
      padding: 3rem 1rem;
      text-align: center;
      color: var(--text-muted);
      font-family: var(--font-mono);
      font-size: 0.9rem;
    }

    @media (max-width: 600px) {
      .form-row { grid-template-columns: 1fr; }
      .link-builder-row { grid-template-columns: 1fr; }
      #asciiBgStage { height: 260px; }
      .profile-card-wrapper { margin-top: -30px; }
      .profile-identity-row { flex-direction: column; align-items: flex-start; }
    }
  </style>
</head>
<body>

  <!-- Top Application Bar -->
  <header class="topbar">
    <div class="brand-logo" onclick="goHome()">persona.cs</div>
    <nav class="nav-actions">
      <button class="btn" onclick="showView('search')">Search</button>
      <button class="btn" onclick="showView('settings')">Settings</button>
      <button class="btn" id="themeToggleBtn" onclick="toggleThemeMode()">Dark/Light</button>
    </nav>
  </header>

  <main id="app">
    <!-- View: Profile Stage & Card Display -->
    <div id="view-profile" class="view-panel">
      <div id="asciiBgStage">
        <canvas id="asciiCanvas"></canvas>
      </div>

      <div class="profile-card-wrapper">
        <div class="profile-card">
          <div class="profile-identity-row">
            <img id="profileAvatar" class="avatar-circular" src="" alt="Avatar">
            <div class="name-audio-group">
              <div class="title-line">
                <span id="profileDisplayName" class="display-name"></span>
                <button id="audioToggle" class="btn btn-icon-compact" onclick="toggleDirectAudio()" style="display:none;">
                  Play Audio
                </button>
              </div>
              <span id="profileUsernameHandle" class="username-handle"></span>
            </div>
          </div>

          <p id="profileBio" class="bio-text"></p>

          <div id="embeddedPlayer" class="embedded-player-container" style="display:none;"></div>

          <div id="profileLinks" class="links-stack"></div>
        </div>
      </div>
    </div>

    <!-- View: Search Directory -->
    <div id="view-search" class="view-panel">
      <div class="panel-box">
        <div class="panel-header">
          <h2>Explore Spaces</h2>
          <p>Index query for local persona repositories</p>
        </div>
        <div class="form-group">
          <input type="text" id="searchInput" class="form-control" placeholder="Search usernames or display names..." oninput="handleSearch()">
        </div>
        <div id="searchResultsList" style="margin-top: 1rem;"></div>
      </div>
    </div>

    <!-- View: Settings, Sign In & Storage Management -->
    <div id="view-settings" class="view-panel">
      <div class="panel-box">
        <div class="panel-header">
          <h2>Control Panel</h2>
          <p>Identity sessions, space creation, and state backups</p>
        </div>

        <div id="sessionStatus" style="margin-bottom: 1.5rem; font-family: var(--font-mono); font-size: 0.9rem;"></div>

        <div id="loginFormSection">
          <h3 style="font-size: 1rem; margin-bottom: 0.75rem;">Log In &amp; Edit Space</h3>
          <div class="form-row">
            <div class="form-group">
              <label>Username</label>
              <input type="text" id="loginUsername" class="form-control" placeholder="handle">
            </div>
            <div class="form-group">
              <label>Password</label>
              <input type="password" id="loginPassword" class="form-control" placeholder="••••••••">
            </div>
          </div>
          <button class="btn btn-primary" onclick="loginToSpace()">Authenticate</button>
          <div id="loginStatus" class="status-msg"></div>
          <hr style="border: 0; border-top: 1px solid var(--border-subtle); margin: 1.5rem 0;">
        </div>

        <div style="margin-bottom: 1.5rem;">
          <h3 style="font-size: 1rem; margin-bottom: 0.5rem;">Create New Persona Space</h3>
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.75rem;">Generate an isolated user profile stage with credentials.</p>
          <button class="btn" onclick="showView('create')">Open Creation Wizard</button>
        </div>

        <hr style="border: 0; border-top: 1px solid var(--border-subtle); margin: 1.5rem 0;">

        <div>
          <h3 style="font-size: 1rem; margin-bottom: 0.5rem;">Storage &amp; Backup Operations (v3)</h3>
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.75rem;">Export entire user registry to JSON or import from an external file.</p>
          <div class="btn-row">
            <button class="btn" onclick="exportDataBackup()">Export JSON</button>
            <label class="btn" style="cursor: pointer;">
              Import JSON <input type="file" id="importFileInput" style="display:none;" accept=".json" onchange="importDataBackup(event)">
            </label>
          </div>
          <div id="backupStatus" class="status-msg"></div>
        </div>
      </div>
    </div>

    <!-- View: Create New Space -->
    <div id="view-create" class="view-panel">
      <div class="panel-box">
        <div class="panel-header">
          <h2>Create New Space</h2>
          <p>Register a unique identity identifier</p>
        </div>
        <div class="form-group">
          <label>Desired Username</label>
          <input type="text" id="createUsername" class="form-control" placeholder="alpha-numeric (e.g. cyber_user)">
        </div>
        <div class="form-group">
          <label>Password</label>
          <input type="password" id="createPassword" class="form-control" placeholder="Password">
        </div>
        <div class="form-group">
          <label>Confirm Password</label>
          <input type="password" id="createPasswordConfirm" class="form-control" placeholder="Re-enter password">
        </div>
        <div class="btn-row">
          <button class="btn btn-primary" onclick="handleCreateSpace()">Register Space</button>
          <button class="btn" onclick="showView('settings')">Cancel</button>
        </div>
        <div id="createStatus" class="status-msg"></div>
      </div>
    </div>

    <!-- View: Profile Space Editor -->
    <div id="view-editor" class="view-panel">
      <div class="panel-box">
        <div class="panel-header">
          <h2>Space Profile Editor</h2>
          <p id="editorSpaceTarget">Configuring Persona</p>
        </div>

        <div class="form-group">
          <label>Display Name</label>
          <input type="text" id="editDisplayName" class="form-control">
        </div>

        <div class="form-group">
          <label>Bio</label>
          <textarea id="editBio" class="form-control"></textarea>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Avatar Portrait (Image File)</label>
            <input type="file" id="editAvatarFile" class="form-control" accept="image/*" onchange="handleImageUpload(event, 'avatar')">
          </div>
          <div class="form-group">
            <label>ASCII Canvas Art (Separate / Fallback)</label>
            <input type="file" id="editAsciiFile" class="form-control" accept="image/*" onchange="handleImageUpload(event, 'ascii')">
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Audio URL (Direct .mp3/.wav or Spotify Embed URL)</label>
            <input type="text" id="editMusicUrl" class="form-control" placeholder="https://.../track.mp3 or spotify track link">
          </div>
          <div class="form-group">
            <label>Default Space Theme</label>
            <select id="editTheme" class="form-control">
              <option value="dark">Dark Theme</option>
              <option value="light">Light Theme</option>
            </select>
          </div>
        </div>

        <div style="margin: 1.5rem 0;">
          <label style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase;">
            Custom Hyperlinks
          </label>
          <div id="linksBuilderStack" style="margin-top: 0.5rem;"></div>
          <button class="btn" style="margin-top: 0.5rem;" onclick="addLinkBuilderRow()">+ Add Link Button</button>
        </div>

        <div class="btn-row">
          <button class="btn btn-primary" onclick="saveSpaceChanges()">Save Changes</button>
          <button class="btn" onclick="previewCurrentActiveSpace()">View My Space</button>
          <button class="btn btn-danger" onclick="deleteActiveSpace()" style="margin-left: auto;">Delete This Space</button>
        </div>
        <div id="editorStatus" class="status-msg"></div>
      </div>
    </div>
  </main>

  <!-- Audio Player Engine -->
  <audio id="html5AudioPlayer" loop preload="none"></audio>

  <script>
    /* =========================================================================
       1. STORAGE KEYS, BANNED USERNAMES & STATE INITIALIZATION
       ========================================================================= */
    const STORAGE_KEY = "personacs_users_v3";
    const BANNED_USERNAMES = [
      "admin", "root", "system", "search", "settings", "create", 
      "editor", "api", "null", "undefined", "help", "support", "explore"
    ];

    // Global application session
    let usersDb = {};
    let activeSessionUsername = null;
    let draftAvatarImage = null;
    let draftAsciiImage = null;

    // ASCII Canvas Animation Runtime
    let asciiAnimationFrame = null;
    let asciiRevealTimers = [];

    // Setup Storage
    function loadUsersDatabase() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        usersDb = raw ? JSON.parse(raw) : {};
      } catch (e) {
        console.error("Storage initialization failed, resetting db", e);
        usersDb = {};
      }
    }

    function saveUsersDatabase() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(usersDb));
      } catch (e) {
        alert("Storage error: Failed to save changes (Local quota exceeded).");
      }
    }

    // SHA-256 Utility for credential storage
    async function sha256Hex(str) {
      const buffer = new TextEncoder().encode(str);
          const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
      return Array.from(new Uint8Array(hashBuffer))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
    }

    /* =========================================================================
       2. NAVIGATION & ROUTING ENGINE
       ========================================================================= */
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

    function toggleThemeMode() {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const target = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', target);
    }

    /* =========================================================================
       3. AUDIO ENGINE (DIRECT AUDIO & SPOTIFY)
       ========================================================================= */
    const audioNode = document.getElementById('html5AudioPlayer');
    const audioToggleBtn = document.getElementById('audioToggle');
    const embedContainer = document.getElementById('embeddedPlayer');

    function stopDirectAudio() {
      audioNode.pause();
      audioNode.currentTime = 0;
      audioNode.src = "";
      audioToggleBtn.style.display = "none";
      audioToggleBtn.textContent = "Play Audio";
      embedContainer.style.display = "none";
      embedContainer.innerHTML = "";
    }

    function setupProfileMedia(url) {
      stopDirectAudio();
      if (!url || typeof url !== 'string' || !url.trim()) return;

      const cleanUrl = url.trim();

      // Check Spotify link
      if (cleanUrl.includes('spotify.com')) {
        let embedUrl = cleanUrl;
        if (!cleanUrl.includes('/embed/')) {
          embedUrl = cleanUrl.replace('spotify.com/', 'spotify.com/embed/');
        }
        embedContainer.innerHTML = `<iframe src="${embedUrl}" allow="encrypted-media; autoplay; clipboard-write"></iframe>`;
        embedContainer.style.display = 'block';
        return;
      }

      // Check Direct Audio (.mp3, .wav, .ogg or regular streaming links)
      audioNode.src = cleanUrl;
      audioToggleBtn.style.display = "inline-flex";
      audioToggleBtn.textContent = "Play Audio";

      // Attempt Play, handle autoplay prevention gracefully
      const playPromise = audioNode.play();
      if (playPromise !== undefined) {
        playPromise.then(() => {
          audioToggleBtn.textContent = "Pause Audio";
        }).catch(() => {
          audioToggleBtn.textContent = "Play Audio";
        });
      }
    }

    function toggleDirectAudio() {
      if (!audioNode.src) return;
      if (audioNode.paused) {
        audioNode.play().then(() => {
          audioToggleBtn.textContent = "Pause Audio";
        }).catch(err => {
          console.warn("Audio play blocked by browser:", err);
          audioToggleBtn.textContent = "Play Audio";
        });
      } else {
        audioNode.pause();
        audioToggleBtn.textContent = "Play Audio";
      }
    }

    /* =========================================================================
       4. SCRAMBLE-REVEAL FULL-WIDTH CANVAS ASCII STAGE ENGINE
       ========================================================================= */
    const ASCII_RAMP = " .':---=+*#%@";

    function clearAsciiTimers() {
      if (asciiAnimationFrame) {
        cancelAnimationFrame(asciiAnimationFrame);
        asciiAnimationFrame = null;
      }
      asciiRevealTimers.forEach(t => clearTimeout(t));
      asciiRevealTimers = [];
    }

    function triggerAsciiBackground(imgSrc) {
      clearAsciiTimers();
      const canvas = document.getElementById('asciiCanvas');
      const ctx = canvas.getContext('2d');
      const stage = document.getElementById('asciiBgStage');

      if (!imgSrc) {
        ctx.fillStyle = "#0a0c10";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        return;
      }

      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        // Dimension resolution for high-density ASCII mapping
        const rect = stage.getBoundingClientRect();
        const stageW = rect.width || window.innerWidth;
        const stageH = rect.height || 380;

        canvas.width = stageW;
        canvas.height = stageH;

        // Downsample offscreen canvas to compute grid characters
        const charCellSize = 8;
        const cols = Math.floor(stageW / charCellSize);
        const rows = Math.floor(stageH / charCellSize);

        const offCanvas = document.createElement('canvas');
        offCanvas.width = cols;
        offCanvas.height = rows;
        const offCtx = offCanvas.getContext('2d');

        // Draw image cover-ratio to low res
        const hRatio = cols / img.width;
        const vRatio = rows / img.height;
        const ratio = Math.max(hRatio, vRatio);
        const centerShiftX = (cols - img.width * ratio) / 2;
        const centerShiftY = (rows - img.height * ratio) / 2;

        offCtx.drawImage(img, 0, 0, img.width, img.height,
                         centerShiftX, centerShiftY, img.width * ratio, img.height * ratio);

        const imgData = offCtx.getImageData(0, 0, cols, rows).data;

        // Build character and brightness map
        const targetAsciiGrid = [];
        for (let r = 0; r < rows; r++) {
          const rowChars = [];
          for (let c = 0; c < cols; c++) {
            const idx = (r * cols + c) * 4;
            const avg = (imgData[idx] * 0.299 + imgData[idx + 1] * 0.587 + imgData[idx + 2] * 0.114);
            const rampIndex = Math.floor((avg / 255) * (ASCII_RAMP.length - 1));
            rowChars.push(ASCII_RAMP[rampIndex]);
          }
          targetAsciiGrid.push(rowChars);
        }

        // Initialize animated reveal matrix
        const currentMatrix = [];
        for (let r = 0; r < rows; r++) {
          currentMatrix[r] = new Array(cols).fill(' ');
        }

        ctx.font = `${charCellSize}px 'JetBrains Mono', monospace`;
        ctx.textBaseline = 'top';

        // Animate scramble progression per column block
        const totalDuration = 1000;
        const startTime = performance.now();

        function renderFrame(now) {
          const elapsed = now - startTime;
          const progress = Math.min(elapsed / totalDuration, 1.0);

          ctx.fillStyle = "#000000";
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const charRevealDelay = (c / cols) * 0.65;
              if (progress > charRevealDelay) {
                if (progress > charRevealDelay + 0.25) {
                  currentMatrix[r][c] = targetAsciiGrid[r][c];
                } else {
                  // Scramble with random glyph
                  currentMatrix[r][c] = ASCII_RAMP[Math.floor(Math.random() * ASCII_RAMP.length)];
                }
              } else {
                currentMatrix[r][c] = ' ';
              }

              const ch = currentMatrix[r][c];
              if (ch !== ' ') {
                ctx.fillStyle = "#38bdf8";
                ctx.globalAlpha = 0.5 + (ASCII_RAMP.indexOf(ch) / ASCII_RAMP.length) * 0.5;
                ctx.fillText(ch, c * charCellSize, r * charCellSize);
              }
            }
          }

          if (progress < 1.0) {
            asciiAnimationFrame = requestAnimationFrame(renderFrame);
          } else {
            // Render final clean pass
            ctx.fillStyle = "#000000";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            for (let r = 0; r < rows; r++) {
              for (let c = 0; c < cols; c++) {
                const ch = targetAsciiGrid[r][c];
                if (ch !== ' ') {
                  ctx.fillStyle = "#38bdf8";
                  ctx.globalAlpha = 0.55 + (ASCII_RAMP.indexOf(ch) / ASCII_RAMP.length) * 0.45;
                  ctx.fillText(ch, c * charCellSize, r * charCellSize);
                }
              }
            }
          }
        }

        asciiAnimationFrame = requestAnimationFrame(renderFrame);
      };

      img.src = imgSrc;
    }

    /* =========================================================================
       5. PROFILE PRESENTATION RENDERER
       ========================================================================= */
    function renderProfileSpace(username) {
      const user = usersDb[username];
      if (!user) {
        showView('search');
        return;
      }

      // Apply theme preference
      document.documentElement.setAttribute('data-theme', user.theme || 'dark');

      // Populate text fields
      document.getElementById('profileDisplayName').textContent = user.displayName || user.username;
      document.getElementById('profileUsernameHandle').textContent = `@${user.username}`;
      document.getElementById('profileBio').textContent = user.bio || '';

      // Avatar setup (using neutral inline data SVG as fallback)
      const defaultAvatar = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%231a202c'/%3E%3Ctext x='50%25' y='55%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='32' fill='%2364748b'%3E" + encodeURIComponent((user.displayName || user.username)[0].toUpperCase()) + "%3C/text%3E%3C/svg%3E";
      const avatarSrc = user.avatar || defaultAvatar;
      document.getElementById('profileAvatar').src = avatarSrc;

      // ASCII Stage initialization (Separate ASCII image fallback to avatar)
      const asciiSource = user.asciiImage || user.avatar || null;
      triggerAsciiBackground(asciiSource);

      // Audio setup
      setupProfileMedia(user.musicUrl || "");

      // Render custom links
      const linksContainer = document.getElementById('profileLinks');
      linksContainer.innerHTML = '';
      if (Array.isArray(user.links)) {
        user.links.forEach(item => {
          if (!item.title || !item.url) return;
          const a = document.createElement('a');
          a.className = 'profile-link-btn';
          a.href = item.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = item.title;
          linksContainer.appendChild(a);
        });
      }

      showView('profile');
    }

    /* =========================================================================
       6. DIRECTORY & SEARCH VIEW
       ========================================================================= */
    function handleSearch() {
      const query = (document.getElementById('searchInput').value || "").toLowerCase().trim();
      const resultsContainer = document.getElementById('searchResultsList');
      resultsContainer.innerHTML = '';

      const usernames = Object.keys(usersDb);
      const matches = usernames.filter(u => {
        const dName = (usersDb[u].displayName || "").toLowerCase();
        return u.toLowerCase().includes(query) || dName.includes(query);
      });

      if (matches.length === 0) {
        resultsContainer.innerHTML = `<div class="empty-state">No persona spaces matching "${escapeHtml(query)}"</div>`;
        return;
      }

      matches.forEach(uname => {
        const u = usersDb[uname];
        const item = document.createElement('div');
        item.className = 'search-result-item';
        item.onclick = () => renderProfileSpace(uname);

        const avatarSrc = u.avatar || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='%231a202c'/%3E%3C/svg%3E";
        item.innerHTML = `
          <div class="search-identity">
            <img class="search-avatar" src="${avatarSrc}" alt="">
            <div>
              <div style="font-weight: 700; font-size: 0.95rem;">${escapeHtml(u.displayName || u.username)}</div>
              <div style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--accent);">@${escapeHtml(u.username)}</div>
            </div>
          </div>
          <span class="btn btn-icon-compact">Visit Space</span>
        `;
        resultsContainer.appendChild(item);
      });
    }

    /* =========================================================================
       7. SETTINGS & CREATION LOGIC
       ========================================================================= */
    function renderSettingsSessionState() {
      const sessionDiv = document.getElementById('sessionStatus');
      const loginSection = document.getElementById('loginFormSection');

      if (activeSessionUsername && usersDb[activeSessionUsername]) {
        sessionDiv.innerHTML = `
          <div style="padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-subtle); border-radius: 6px;">
            <span>Active Session: <strong>@${activeSessionUsername}</strong></span>
            <div class="btn-row" style="margin-top: 0.5rem;">
              <button class="btn btn-primary" onclick="openEditorForSession()">Open Space Editor</button>
              <button class="btn" onclick="logoutSession()">Sign Out</button>
            </div>
          </div>
        `;
        loginSection.style.display = 'none';
      } else {
        sessionDiv.innerHTML = `<p style="color: var(--text-muted)">Not logged into any persona space.</p>`;
        loginSection.style.display = 'block';
      }
    }

    async function loginToSpace() {
      const u = document.getElementById('loginUsername').value.trim();
      const p = document.getElementById('loginPassword').value;
      const status = document.getElementById('loginStatus');
      status.textContent = '';

      if (!u || !p) {
        status.className = 'status-msg error';
        status.textContent = 'Please provide both username and password.';
        return;
      }

      const user = usersDb[u];
      if (!user) {
        status.className = 'status-msg error';
        status.textContent = 'Invalid credentials provided.';
        return;
      }

      const hash = await sha256Hex(p);
      if (user.passwordHash !== hash) {
        status.className = 'status-msg error';
        status.textContent = 'Invalid credentials provided.';
        return;
      }

      activeSessionUsername = u;
      document.getElementById('loginUsername').value = '';
      document.getElementById('loginPassword').value = '';
      status.className = 'status-msg success';
      status.textContent = 'Authenticated. Opening editor...';

      setTimeout(() => {
        openEditorForSession();
      }, 400);
    }

    function logoutSession() {
      activeSessionUsername = null;
      renderSettingsSessionState();
    }

    async function handleCreateSpace() {
      const uInput = document.getElementById('createUsername').value.trim();
      const p = document.getElementById('createPassword').value;
      const cp = document.getElementById('createPasswordConfirm').value;
      const status = document.getElementById('createStatus');
      status.textContent = '';

      const usernameRegex = /^[a-zA-Z0-9_-]{3,24}$/;
      if (!usernameRegex.test(uInput)) {
        status.className = 'status-msg error';
        status.textContent = 'Username must be 3-24 characters containing only alphanumeric, _, or -.';
        return;
      }

      if (BANNED_USERNAMES.includes(uInput.toLowerCase())) {
        status.className = 'status-msg error';
        status.textContent = 'That username is reserved by the system.';
        return;
      }

      if (usersDb[uInput]) {
        status.className = 'status-msg error';
        status.textContent = 'Username already registered.';
        return;
      }

      if (!p || p.length < 6) {
        status.className = 'status-msg error';
        status.textContent = 'Password must be at least 6 characters.';
        return;
      }

      if (p !== cp) {
        status.className = 'status-msg error';
        status.textContent = 'Passwords do not match.';
        return;
      }

      const hash = await sha256Hex(p);
      usersDb[uInput] = {
        username: uInput,
        displayName: uInput,
        passwordHash: hash,
        bio: "",
        avatar: "",
        asciiImage: "",
        musicUrl: "",
        theme: "dark",
        links: []
      };

      saveUsersDatabase();
      activeSessionUsername = uInput;

      document.getElementById('createUsername').value = '';
      document.getElementById('createPassword').value = '';
      document.getElementById('createPasswordConfirm').value = '';

      status.className = 'status-msg success';
      status.textContent = 'Space successfully created! Redirecting to editor...';

      setTimeout(() => {
        openEditorForSession();
      }, 500);
    }

    /* =========================================================================
       8. SPACE EDITOR IMPLEMENTATION
       ========================================================================= */
    function openEditorForSession() {
      if (!activeSessionUsername || !usersDb[activeSessionUsername]) {
        showView('settings');
        return;
      }

      const user = usersDb[activeSessionUsername];
      document.getElementById('editorSpaceTarget').textContent = `Configuring persona @${user.username}`;
      document.getElementById('editDisplayName').value = user.displayName || '';
      document.getElementById('editBio').value = user.bio || '';
      document.getElementById('editMusicUrl').value = user.musicUrl || '';
      document.getElementById('editTheme').value = user.theme || 'dark';

      draftAvatarImage = user.avatar || "";
      draftAsciiImage = user.asciiImage || "";

      document.getElementById('editAvatarFile').value = '';
      document.getElementById('editAsciiFile').value = '';
      document.getElementById('editorStatus').textContent = '';

      renderLinkBuilderStack(user.links || []);
      showView('editor');
    }

    function handleImageUpload(e, type) {
      const file = e.target.files[0];
      if (!file) return;

      if (file.size > 2 * 1024 * 1024) {
        alert("Image exceeds 2MB limit. Please choose a smaller file.");
        e.target.value = '';
        return;
      }

      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        if (type === 'avatar') {
          draftAvatarImage = uploadEvent.target.result;
        } else if (type === 'ascii') {
          draftAsciiImage = uploadEvent.target.result;
        }
      };
      reader.readAsDataURL(file);
    }

    function renderLinkBuilderStack(links) {
      const container = document.getElementById('linksBuilderStack');
      container.innerHTML = '';
      links.forEach(item => addLinkBuilderRow(item.title, item.url));
    }

    function addLinkBuilderRow(title = '', url = '') {
      const container = document.getElementById('linksBuilderStack');
      const row = document.createElement('div');
      row.className = 'link-builder-row';
      row.innerHTML = `
        <input type="text" class="form-control link-title-input" placeholder="Title" value="${escapeHtml(title)}">
                <input type="text" class="form-control link-url-input" placeholder="https://..." value="${escapeHtml(url)}">
        <button class="btn btn-danger btn-icon-compact" onclick="this.parentElement.remove()">Remove</button>
      `;
      container.appendChild(row);
    }

    function saveSpaceChanges() {
      if (!activeSessionUsername || !usersDb[activeSessionUsername]) return;

      const user = usersDb[activeSessionUsername];
      user.displayName = document.getElementById('editDisplayName').value.trim() || user.username;
      user.bio = document.getElementById('editBio').value;
      user.musicUrl = document.getElementById('editMusicUrl').value.trim();
      user.theme = document.getElementById('editTheme').value;
      user.avatar = draftAvatarImage;
      user.asciiImage = draftAsciiImage;

      // Extract custom links
      const links = [];
      const rows = document.querySelectorAll('#linksBuilderStack .link-builder-row');
      rows.forEach(r => {
        const t = r.querySelector('.link-title-input').value.trim();
        const u = r.querySelector('.link-url-input').value.trim();
        if (t && u) links.push({ title: t, url: u });
      });
      user.links = links;

      saveUsersDatabase();
      const status = document.getElementById('editorStatus');
      status.className = 'status-msg success';
      status.textContent = 'Changes saved successfully!';
    }

    function previewCurrentActiveSpace() {
      if (activeSessionUsername) {
        renderProfileSpace(activeSessionUsername);
      }
    }

    function deleteActiveSpace() {
      if (!activeSessionUsername) return;
      const conf = confirm(`Are you completely sure you want to permanently delete @${activeSessionUsername}? This cannot be undone.`);
      if (conf) {
        delete usersDb[activeSessionUsername];
        saveUsersDatabase();
        activeSessionUsername = null;
        goHome();
      }
    }

    /* =========================================================================
       9. EXPORT & IMPORT BACKUP SYSTEM
       ========================================================================= */
    function exportDataBackup() {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(usersDb, null, 2));
      const dlAnchor = document.createElement('a');
      dlAnchor.setAttribute("href", dataStr);
      dlAnchor.setAttribute("download", `persona_cs_backup_v3_${Date.now()}.json`);
      document.body.appendChild(dlAnchor);
      dlAnchor.click();
      dlAnchor.remove();
    }

    function importDataBackup(event) {
      const file = event.target.files[0];
      const status = document.getElementById('backupStatus');
      status.textContent = '';

      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target.result);
          if (typeof parsed !== 'object' || parsed === null) {
            throw new Error("Invalid payload schema");
          }
          usersDb = parsed;
          saveUsersDatabase();
          status.className = 'status-msg success';
          status.textContent = 'Database imported successfully! Refreshing...';
          setTimeout(() => {
            goHome();
          }, 800);
        } catch (err) {
          status.className = 'status-msg error';
          status.textContent = 'Import failed: The selected file is not valid JSON.';
        }
      };
      reader.readAsText(file);
    }

    function escapeHtml(str) {
      return (str || '').replace(/[&<>"']/g, m => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      }[m]));
    }

    /* =========================================================================
       10. APPLICATION ENTRY POINT
       ========================================================================= */
    window.addEventListener('DOMContentLoaded', () => {
      loadUsersDatabase();
      goHome();
    });

    window.addEventListener('resize', () => {
      const activePanel = document.querySelector('.view-panel.active');
      if (activePanel && activePanel.id === 'view-profile') {
        const u = document.getElementById('profileUsernameHandle').textContent.replace('@', '');
        if (usersDb[u]) {
          const asciiSource = usersDb[u].asciiImage || usersDb[u].avatar || null;
          triggerAsciiBackground(asciiSource);
        }
      }
    });
  </script>
</body>
</html>
