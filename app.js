/**
 * Ableton ADHD Assistant — Frontend
 * Connects to the local WebSocket server and drives the dashboard UI.
 */

'use strict';

// ─── WebSocket ────────────────────────────────────────────────────────────────

const WS_URL = `ws://${location.host}`;
let ws = null;
let wsRetryDelay = 1000;
const MAX_RETRY_DELAY = 16000;

function connectWS() {
  ws = new WebSocket(WS_URL);

  ws.addEventListener('open', () => {
    console.log('[WS] Connected');
    wsRetryDelay = 1000;
    ui.setConnectionStatus('connected');
  });

  ws.addEventListener('message', (evt) => {
    try {
      handleMessage(JSON.parse(evt.data));
    } catch (e) {
      console.warn('[WS] Parse error', e);
    }
  });

  ws.addEventListener('close', () => {
    console.warn('[WS] Disconnected — retrying in', wsRetryDelay, 'ms');
    ui.setConnectionStatus('ws-down');
    setTimeout(connectWS, wsRetryDelay);
    wsRetryDelay = Math.min(wsRetryDelay * 2, MAX_RETRY_DELAY);
  });

  ws.addEventListener('error', () => {});
}

function send(obj) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(obj));
  }
}

// ─── State ────────────────────────────────────────────────────────────────────

const state = {
  sessionStartTime: Date.now(),
  oscConnected: false,
  isPlaying: false,
  bpm: null,
  tracks: {},   // index -> { name, peakDb, rmsDb, ... }
  master: { peakDb: null, rmsDb: null, isClipping: false },
  alerts: [],
  currentTip: null,
  maxAlerts: 20,
  soundAlertsCritical: true,
  soundAlertsWarning: false,
  pomodoro: null,
  pomodoroRemaining: 0,
  pomodoroPhase: 'work',
};

const checklist = loadChecklist();

// ─── Message Handler ──────────────────────────────────────────────────────────

function handleMessage(msg) {
  switch (msg.type) {
    case 'init':
      state.sessionStartTime = msg.sessionStartTime;
      state.oscConnected = msg.oscConnected;
      state.isPlaying = msg.isPlaying;
      state.bpm = msg.bpm;
      state.pomodoro = msg.pomodoroState;
      ui.setOscStatus(msg.oscConnected);
      ui.setPlayState(msg.isPlaying);
      ui.setBpm(msg.bpm);
      if (msg.tip) ui.setTip(msg.tip);
      if (msg.snapshot) updateSnapshot(msg.snapshot);
      break;

    case 'snapshot':
      updateSnapshot(msg.data);
      break;

    case 'alerts':
      for (const alert of msg.alerts) {
        addAlert(alert);
      }
      break;

    case 'tip':
      state.currentTip = msg.tip;
      ui.setTip(msg.tip);
      break;

    case 'oscStatus':
      state.oscConnected = msg.connected;
      ui.setOscStatus(msg.connected);
      break;

    case 'playState':
      state.isPlaying = msg.isPlaying;
      ui.setPlayState(msg.isPlaying);
      break;

    case 'tempo':
      state.bpm = msg.bpm;
      ui.setBpm(msg.bpm);
      break;

    case 'pomodoroState':
      state.pomodoro = msg.state;
      ui.updatePomodoro(msg.state);
      break;

    case 'pomodoroTick':
      state.pomodoroRemaining = msg.remaining;
      state.pomodoroPhase = msg.phase;
      ui.updatePomodoroTick(msg.remaining, msg.phase, state.pomodoro);
      break;

    case 'pomodoroPhaseChange':
      state.pomodoroPhase = msg.phase;
      ui.onPomodoroPhaseChange(msg.phase);
      audio.playPhaseChime();
      if (msg.phase === 'break') {
        addAlert({
          id: `pomo_break_${Date.now()}`,
          severity: 'info',
          category: 'adhd',
          target: 'Pomodoro',
          title: 'Time for a break! 🎉',
          message: 'Great work session. Step away, rest your ears, hydrate.',
          action: 'Stretch, look out the window, or make a drink. Back in a few.',
          timestamp: Date.now(),
        });
      } else {
        addAlert({
          id: `pomo_work_${Date.now()}`,
          severity: 'info',
          category: 'adhd',
          target: 'Pomodoro',
          title: 'Break over — let\'s go! 🔥',
          message: 'Pick up where you left off. What\'s the one thing you\'re working on this session?',
          action: 'Check your session goal and dive back in.',
          timestamp: Date.now(),
        });
      }
      break;

    case 'sessionReset':
      state.sessionStartTime = msg.sessionStartTime;
      break;
  }
}

// ─── Snapshot → Meter UI ──────────────────────────────────────────────────────

function updateSnapshot(snapshot) {
  // Master
  if (snapshot.master) {
    state.master = snapshot.master;
    ui.updateMasterMeter(snapshot.master);
  }

  // Tracks
  for (const t of snapshot.tracks || []) {
    state.tracks[t.index] = t;
    ui.ensureTrackMeter(t);
    ui.updateTrackMeter(t);
  }
}

// ─── Alerts ───────────────────────────────────────────────────────────────────

function addAlert(alert) {
  // Deduplicate by id
  if (state.alerts.find(a => a.id === alert.id)) return;

  state.alerts.unshift(alert);
  if (state.alerts.length > state.maxAlerts) state.alerts.pop();

  ui.renderAlert(alert);
  ui.updateAlertBadge(state.alerts.length);

  // Sound cue
  if (alert.severity === 'critical' && state.soundAlertsCritical) {
    audio.playClipBeep();
  } else if (alert.severity === 'warning' && state.soundAlertsWarning) {
    audio.playWarningBeep();
  }
}

function clearAlerts() {
  state.alerts = [];
  ui.clearAlertFeed();
  ui.updateAlertBadge(0);
}

// ─── Audio Cues ───────────────────────────────────────────────────────────────

const audio = (() => {
  let ctx = null;

  function getCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    return ctx;
  }

  function beep(freq, duration, gain = 0.15, type = 'sine') {
    try {
      const c = getCtx();
      const osc = c.createOscillator();
      const gainNode = c.createGain();
      osc.connect(gainNode);
      gainNode.connect(c.destination);
      osc.frequency.value = freq;
      osc.type = type;
      gainNode.gain.setValueAtTime(gain, c.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
      osc.start(c.currentTime);
      osc.stop(c.currentTime + duration);
    } catch (_) {}
  }

  return {
    playClipBeep() {
      beep(880, 0.15, 0.2, 'square');
      setTimeout(() => beep(660, 0.1, 0.15, 'square'), 160);
    },
    playWarningBeep() {
      beep(440, 0.2, 0.1, 'sine');
    },
    playPhaseChime() {
      beep(523, 0.3, 0.12, 'sine');
      setTimeout(() => beep(659, 0.3, 0.1, 'sine'), 200);
      setTimeout(() => beep(784, 0.5, 0.1, 'sine'), 400);
    },
  };
})();

// ─── UI ───────────────────────────────────────────────────────────────────────

const ui = (() => {
  // Cache DOM refs
  const els = {
    sessionTimer:     document.getElementById('sessionTimer'),
    bpmDisplay:       document.getElementById('bpmDisplay'),
    playIndicator:    document.getElementById('playIndicator'),
    playIcon:         document.getElementById('playIcon'),
    oscStatus:        document.getElementById('oscStatus'),
    oscLabel:         document.getElementById('oscLabel'),
    alertsFeed:       document.getElementById('alertsFeed'),
    alertsEmpty:      document.getElementById('alertsEmpty'),
    alertBadge:       document.getElementById('alertBadge'),
    tipTitle:         document.getElementById('tipTitle'),
    tipBody:          document.getElementById('tipBody'),
    tipTags:          document.getElementById('tipTags'),
    trackMetersList:  document.getElementById('trackMetersList'),
    fillMaster:       document.getElementById('fill-master'),
    fillMasterRms:    document.getElementById('fill-master-rms'),
    dbMaster:         document.getElementById('db-master'),
    clipMaster:       document.getElementById('clip-master'),
    checklistFill:    document.getElementById('checklistFill'),
    checklistCount:   document.getElementById('checklistCount'),
    pomodoroTime:     document.getElementById('pomodoroTime'),
    pomodoroPhaseLabel: document.getElementById('pomodoroPhaseLabel'),
    pomodoroPhaseBadge: document.getElementById('pomodoroPhaseBadge'),
    pomodoroRingProgress: document.getElementById('pomodoroRingProgress'),
    startPomodoroBtn: document.getElementById('startPomodoroBtn'),
    stopPomodoroBtn:  document.getElementById('stopPomodoroBtn'),
  };

  // DB → bar percentage mapping (log scale, -60dB = 0%, 0dB = 100%)
  function dbToPercent(db) {
    if (db === null || !isFinite(db)) return 0;
    const clamped = Math.max(-60, Math.min(0, db));
    return ((clamped + 60) / 60) * 100;
  }

  function formatDb(db) {
    if (db === null || !isFinite(db)) return '—';
    return `${db > 0 ? '+' : ''}${db.toFixed(1)}`;
  }

  function severityIcon(severity) {
    return severity === 'critical' ? '🔴' : severity === 'warning' ? '🟡' : 'ℹ️';
  }

  function relativeTime(ts) {
    const s = Math.round((Date.now() - ts) / 1000);
    if (s < 5) return 'now';
    if (s < 60) return `${s}s ago`;
    return `${Math.round(s / 60)}m ago`;
  }

  return {
    setConnectionStatus(status) {
      // generic WS status — not shown separately since oscStatus covers it
    },

    setOscStatus(connected) {
      const badge = els.oscStatus;
      badge.className = 'osc-badge ' + (connected ? 'connected' : 'simulating');
      els.oscLabel.textContent = connected ? 'Ableton Live' : 'Simulating';
    },

    setPlayState(playing) {
      const ind = els.playIndicator;
      ind.className = 'play-indicator ' + (playing ? 'playing' : 'stopped');
      els.playIcon.textContent = playing ? '▶' : '■';
    },

    setBpm(bpm) {
      els.bpmDisplay.textContent = bpm ? Math.round(bpm) : '—';
    },

    updateMasterMeter(master) {
      const pct = dbToPercent(master.peakDb);
      const rPct = dbToPercent(master.rmsDb);
      els.fillMaster.style.width = pct + '%';
      els.fillMasterRms.style.width = rPct + '%';
      els.dbMaster.textContent = formatDb(master.peakDb);

      if (master.isClipping) {
        els.clipMaster.classList.add('active');
        document.getElementById('meter-master').classList.add('clipping');
      } else {
        document.getElementById('meter-master').classList.remove('clipping');
      }
    },

    ensureTrackMeter(track) {
      const id = `meter-track-${track.index}`;
      if (document.getElementById(id)) return;

      const row = document.createElement('div');
      row.className = 'track-meter';
      row.id = id;
      row.dataset.index = track.index;
      row.innerHTML = `
        <div class="track-label">
          <span class="track-name" title="${track.name}">${track.name}</span>
          <span class="track-db-value" id="db-track-${track.index}">—</span>
        </div>
        <div class="meter-bar-wrap">
          <div class="meter-bar">
            <div class="meter-fill" id="fill-track-${track.index}"></div>
          </div>
          <div class="meter-bar">
            <div class="meter-fill rms-fill" id="fill-track-rms-${track.index}"></div>
          </div>
        </div>
        <div class="clip-latch" id="clip-track-${track.index}" title="Click to reset clip indicator">CLIP</div>
      `;

      // Click on clip latch clears it
      row.querySelector('.clip-latch').addEventListener('click', (e) => {
        e.stopPropagation();
        send({ type: 'clearClip', index: track.index });
        e.target.classList.remove('active');
      });

      els.trackMetersList.appendChild(row);
    },

    updateTrackMeter(track) {
      const fillEl = document.getElementById(`fill-track-${track.index}`);
      const fillRmsEl = document.getElementById(`fill-track-rms-${track.index}`);
      const dbEl = document.getElementById(`db-track-${track.index}`);
      const clipEl = document.getElementById(`clip-track-${track.index}`);
      const rowEl = document.getElementById(`meter-track-${track.index}`);
      if (!fillEl) return;

      fillEl.style.width = dbToPercent(track.peakDb) + '%';
      if (fillRmsEl) fillRmsEl.style.width = dbToPercent(track.rmsDb) + '%';
      if (dbEl) dbEl.textContent = formatDb(track.peakDb);

      if (rowEl) {
        rowEl.classList.toggle('muted', !!track.isMuted);
        rowEl.classList.toggle('clipping', track.isClipping);
      }
      if (clipEl) clipEl.classList.toggle('active', !!track.hasClipLatch);

      // Update track name if it changed
      const nameEl = rowEl?.querySelector('.track-name');
      if (nameEl && track.name && nameEl.textContent !== track.name) {
        nameEl.textContent = track.name;
        nameEl.title = track.name;
      }
    },

    renderAlert(alert) {
      const feed = els.alertsFeed;
      const empty = els.alertsEmpty;
      if (empty) empty.remove();

      const card = document.createElement('div');
      card.className = `alert-card ${alert.severity}`;
      card.id = `alert-${alert.id}`;
      card.innerHTML = `
        <span class="alert-icon">${severityIcon(alert.severity)}</span>
        <div class="alert-body">
          <div class="alert-target">${escHtml(alert.target)}</div>
          <div class="alert-title">${escHtml(alert.title)}</div>
          <div class="alert-message">${escHtml(alert.message)}</div>
          <div class="alert-action">${escHtml(alert.action)}</div>
        </div>
        <span class="alert-time">${relativeTime(alert.timestamp)}</span>
        <button class="alert-dismiss" title="Dismiss">✕</button>
      `;

      card.querySelector('.alert-dismiss').addEventListener('click', () => {
        card.remove();
        state.alerts = state.alerts.filter(a => a.id !== alert.id);
        ui.updateAlertBadge(state.alerts.length);
        if (feed.children.length === 0) {
          ui.clearAlertFeed();
        }
      });

      feed.insertBefore(card, feed.firstChild);

      // Prune excess cards from DOM
      const cards = feed.querySelectorAll('.alert-card');
      if (cards.length > state.maxAlerts) {
        cards[cards.length - 1].remove();
      }
    },

    clearAlertFeed() {
      const feed = els.alertsFeed;
      feed.innerHTML = '';
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.id = 'alertsEmpty';
      empty.innerHTML = '<span class="empty-icon">✅</span><span>No alerts — mix is looking clean!</span>';
      feed.appendChild(empty);
    },

    updateAlertBadge(count) {
      const badge = els.alertBadge;
      if (count > 0) {
        badge.textContent = count > 99 ? '99+' : count;
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }
    },

    setTip(tip) {
      els.tipTitle.textContent = tip.title;
      els.tipBody.textContent = tip.body;
      els.tipTags.innerHTML = (tip.tags || []).map(t =>
        `<span class="tip-tag">${escHtml(t)}</span>`
      ).join('');
    },

    updatePomodoro(pomState) {
      if (!pomState) {
        els.startPomodoroBtn.disabled = false;
        els.stopPomodoroBtn.disabled = true;
        els.pomodoroPhaseBadge.className = 'pomodoro-phase-badge';
        els.pomodoroPhaseBadge.textContent = 'Stopped';
        els.pomodoroTime.textContent = `${document.getElementById('workMinutes').value}:00`;
        els.pomodoroPhaseLabel.textContent = 'WORK';
        els.pomodoroRingProgress.setAttribute('stroke-dashoffset', 327);
        els.pomodoroRingProgress.classList.remove('break-phase');
        return;
      }
      els.startPomodoroBtn.disabled = true;
      els.stopPomodoroBtn.disabled = false;
      const phase = pomState.phase;
      els.pomodoroPhaseBadge.className = `pomodoro-phase-badge ${phase}`;
      els.pomodoroPhaseBadge.textContent = phase === 'work' ? 'Working' : 'Break';
      els.pomodoroPhaseLabel.textContent = phase.toUpperCase();
      els.pomodoroRingProgress.classList.toggle('break-phase', phase === 'break');
    },

    updatePomodoroTick(remaining, phase, pomState) {
      const totalMs = phase === 'work'
        ? (pomState?.workMs || 25 * 60000)
        : (pomState?.breakMs || 5 * 60000);
      const pct = 1 - (remaining / totalMs);
      const circumference = 327;
      const offset = circumference * (1 - pct);
      els.pomodoroRingProgress.setAttribute('stroke-dashoffset', offset.toFixed(1));

      const secs = Math.floor(remaining / 1000);
      const m = Math.floor(secs / 60).toString().padStart(2, '0');
      const s = (secs % 60).toString().padStart(2, '0');
      els.pomodoroTime.textContent = `${m}:${s}`;
    },

    onPomodoroPhaseChange(phase) {
      els.pomodoroPhaseBadge.className = `pomodoro-phase-badge ${phase}`;
      els.pomodoroPhaseBadge.textContent = phase === 'work' ? 'Working' : 'Break';
      els.pomodoroPhaseLabel.textContent = phase.toUpperCase();
      els.pomodoroRingProgress.classList.toggle('break-phase', phase === 'break');
    },
  };
})();

// ─── Checklist ────────────────────────────────────────────────────────────────

function loadChecklist() {
  try {
    return JSON.parse(localStorage.getItem('adhd_checklist') || '{}');
  } catch (_) { return {}; }
}

function saveChecklist() {
  try {
    localStorage.setItem('adhd_checklist', JSON.stringify(checklist));
  } catch (_) {}
}

function initChecklist() {
  const items = document.querySelectorAll('.check-item');
  items.forEach(item => {
    const id = item.dataset.id;
    if (checklist[id]) item.classList.add('done');

    const btn = item.querySelector('.check-btn');
    const toggle = () => {
      const done = !item.classList.contains('done');
      item.classList.toggle('done', done);
      checklist[id] = done;
      saveChecklist();
      updateChecklistProgress();
    };
    btn.addEventListener('click', (e) => { e.stopPropagation(); toggle(); });
    item.addEventListener('click', toggle);
  });
  updateChecklistProgress();
}

function updateChecklistProgress() {
  const items = document.querySelectorAll('.check-item');
  const done = document.querySelectorAll('.check-item.done').length;
  const total = items.length;
  const pct = total ? (done / total) * 100 : 0;
  document.getElementById('checklistFill').style.width = pct + '%';
  document.getElementById('checklistCount').textContent = `${done}/${total} done`;
}

function resetChecklist() {
  Object.keys(checklist).forEach(k => delete checklist[k]);
  saveChecklist();
  document.querySelectorAll('.check-item').forEach(i => i.classList.remove('done'));
  updateChecklistProgress();
}

// ─── Settings ─────────────────────────────────────────────────────────────────

function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem('adhd_settings') || '{}');
    if (s.darkMode === false) document.body.classList.remove('dark-mode');
    if (s.highContrast) document.body.classList.add('high-contrast');
    if (s.reduceMotion) document.body.classList.add('reduce-motion');
    state.soundAlertsCritical = s.soundAlertsCritical !== false;
    state.soundAlertsWarning = !!s.soundAlertsWarning;
    state.maxAlerts = s.maxAlerts || 20;

    document.getElementById('darkModeToggle').checked = s.darkMode !== false;
    document.getElementById('highContrastToggle').checked = !!s.highContrast;
    document.getElementById('reduceMotionToggle').checked = !!s.reduceMotion;
    document.getElementById('soundAlertsToggle').checked = state.soundAlertsCritical;
    document.getElementById('soundWarningsToggle').checked = state.soundAlertsWarning;
    document.getElementById('maxAlerts').value = state.maxAlerts;
  } catch (_) {}
}

function saveSettings() {
  const s = {
    darkMode: document.getElementById('darkModeToggle').checked,
    highContrast: document.getElementById('highContrastToggle').checked,
    reduceMotion: document.getElementById('reduceMotionToggle').checked,
    soundAlertsCritical: document.getElementById('soundAlertsToggle').checked,
    soundAlertsWarning: document.getElementById('soundWarningsToggle').checked,
    maxAlerts: parseInt(document.getElementById('maxAlerts').value) || 20,
  };

  document.body.classList.toggle('dark-mode', s.darkMode);
  document.body.classList.toggle('high-contrast', s.highContrast);
  document.body.classList.toggle('reduce-motion', s.reduceMotion);
  state.soundAlertsCritical = s.soundAlertsCritical;
  state.soundAlertsWarning = s.soundAlertsWarning;
  state.maxAlerts = s.maxAlerts;

  try { localStorage.setItem('adhd_settings', JSON.stringify(s)); } catch (_) {}
}

// ─── Session Timer ────────────────────────────────────────────────────────────

function startSessionTimer() {
  setInterval(() => {
    const elapsed = Date.now() - state.sessionStartTime;
    const h = Math.floor(elapsed / 3600000).toString().padStart(2, '0');
    const m = Math.floor((elapsed % 3600000) / 60000).toString().padStart(2, '0');
    const s = Math.floor((elapsed % 60000) / 1000).toString().padStart(2, '0');
    document.getElementById('sessionTimer').textContent = `${h}:${m}:${s}`;
  }, 1000);
}

// ─── Event Wiring ─────────────────────────────────────────────────────────────

function wireEvents() {
  // Focus mode toggle
  document.getElementById('focusModeBtn').addEventListener('click', () => {
    document.body.classList.toggle('focus-mode');
    const active = document.body.classList.contains('focus-mode');
    document.getElementById('focusModeBtn').textContent = active ? '⚡ Exit Focus' : '⚡ Focus Mode';
  });

  // Next tip
  document.getElementById('nextTipBtn').addEventListener('click', () => {
    send({ type: 'requestTip' });
  });

  // Clear alerts
  document.getElementById('clearAlertsBtn').addEventListener('click', clearAlerts);

  // Clear all clip latches
  document.getElementById('clearAllClipsBtn').addEventListener('click', () => {
    send({ type: 'clearClip', index: 'master' });
    Object.keys(state.tracks).forEach(idx => {
      send({ type: 'clearClip', index: parseInt(idx) });
    });
    document.querySelectorAll('.clip-latch').forEach(el => el.classList.remove('active'));
  });

  // Master clip latch click
  document.getElementById('clip-master').addEventListener('click', () => {
    send({ type: 'clearClip', index: 'master' });
    document.getElementById('clip-master').classList.remove('active');
  });

  // Settings modal
  document.getElementById('settingsBtn').addEventListener('click', () => {
    document.getElementById('settingsModal').removeAttribute('hidden');
  });
  document.getElementById('closeSettingsBtn').addEventListener('click', () => {
    document.getElementById('settingsModal').setAttribute('hidden', '');
    saveSettings();
  });
  document.getElementById('settingsModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      e.currentTarget.setAttribute('hidden', '');
      saveSettings();
    }
  });

  // All settings toggles auto-save
  ['darkModeToggle','highContrastToggle','reduceMotionToggle','soundAlertsToggle','soundWarningsToggle'].forEach(id => {
    document.getElementById(id).addEventListener('change', saveSettings);
  });
  document.getElementById('maxAlerts').addEventListener('change', saveSettings);

  // Reset session
  document.getElementById('resetSessionBtn').addEventListener('click', () => {
    send({ type: 'resetSession' });
    state.sessionStartTime = Date.now();
  });

  // Pomodoro
  document.getElementById('startPomodoroBtn').addEventListener('click', () => {
    const workMinutes = parseInt(document.getElementById('workMinutes').value) || 25;
    const breakMinutes = parseInt(document.getElementById('breakMinutes').value) || 5;
    send({ type: 'startPomodoro', workMinutes, breakMinutes });
  });
  document.getElementById('stopPomodoroBtn').addEventListener('click', () => {
    send({ type: 'stopPomodoro' });
  });

  // Checklist reset
  document.getElementById('resetChecklistBtn').addEventListener('click', resetChecklist);

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'f' || e.key === 'F') {
      document.getElementById('focusModeBtn').click();
    }
    if (e.key === 't' || e.key === 'T') {
      document.getElementById('nextTipBtn').click();
    }
    if (e.key === 'Escape') {
      document.getElementById('settingsModal').setAttribute('hidden', '');
      saveSettings();
    }
  });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ─── Init ─────────────────────────────────────────────────────────────────────

function init() {
  wireEvents();
  initChecklist();
  loadSettings();
  startSessionTimer();
  connectWS();
}

init();
