/**
 * app.js — Sonic Worlds entry point
 *
 * Wires together:
 *   AudioEngine  → real-time FFT / BPM / transient data
 *   VisualEngine → Three.js scene driven by audio
 *   ExportEngine → MediaRecorder clip capture
 *   UI           → buttons, meters, BPM ring, toasts
 */

import { AudioEngine }              from './js/audio-engine.js';
import { VisualEngine, THEME_NAMES } from './js/visual-engine.js';
import { ExportEngine, triggerDownload } from './js/export-engine.js';

/* ═══════════════════════════════════════════════════════
   DOM refs
═══════════════════════════════════════════════════════ */
const $ = id => document.getElementById(id);

const splash     = $('splash');
const splashBtn  = $('splash-btn');
const micBtn     = $('mic-btn');
const recordBtn  = $('record-btn');
const exportBtn  = $('export-btn');
const themeSel   = $('theme-selector');
const themeBadge = $('theme-badge');
const recBadge   = $('rec-badge');
const recTimer   = $('rec-timer');
const beatFlash  = $('beat-flash');
const toast      = $('toast');
const bpmValue   = $('bpm-value');
const bpmArc     = $('bpm-arc');
const meterBass  = $('meter-bass');
const meterMid   = $('meter-mid');
const meterHigh  = $('meter-high');
const canvas     = $('canvas');

/* ═══════════════════════════════════════════════════════
   State
═══════════════════════════════════════════════════════ */
let audio   = new AudioEngine();
let visual  = new VisualEngine(canvas);
let exporter = null;

let micActive      = false;
let currentTheme   = 'cyber';
let lastExportUrl  = null;
let lastExportName = null;
let toastTimeout   = null;

/* BPM ring: circumference of r=28 circle */
const BPM_CIRC = 2 * Math.PI * 28; // ≈ 175.9

/* ═══════════════════════════════════════════════════════
   Boot
═══════════════════════════════════════════════════════ */
visual.init();   // start rendering immediately (silent mode)
setThemeUI('cyber');

/* ═══════════════════════════════════════════════════════
   Splash → begin
═══════════════════════════════════════════════════════ */
splashBtn.addEventListener('click', async () => {
  splash.style.transition = 'opacity .5s';
  splash.style.opacity    = '0';
  setTimeout(() => splash.remove(), 520);
  await startMic();
});

/* ═══════════════════════════════════════════════════════
   Microphone
═══════════════════════════════════════════════════════ */
micBtn.addEventListener('click', async () => {
  if (!micActive) {
    await startMic();
  } else {
    stopMic();
  }
});

async function startMic() {
  try {
    await audio.start();
    micActive = true;
    micBtn.classList.add('active');
    micBtn.setAttribute('aria-label', 'Stop microphone');

    // Exporter needs audio.stream, so init it here after mic is ready
    initExporter();

    showToast('Mic live — play some music!');
    requestAnimationFrame(analyseLoop);
  } catch (err) {
    showToast('Mic access denied. Check browser permissions.');
    console.error('Mic error:', err);
  }
}

function stopMic() {
  audio.stop();
  micActive = false;
  micBtn.classList.remove('active');
  micBtn.setAttribute('aria-label', 'Start microphone');

  // Reset meters
  setMeter(meterBass, 0);
  setMeter(meterMid,  0);
  setMeter(meterHigh, 0);
  bpmValue.textContent = '--';
  setBPMRing(0);
}

/* ═══════════════════════════════════════════════════════
   Audio → Visual loop
═══════════════════════════════════════════════════════ */
function analyseLoop() {
  if (!micActive) return;

  const data = audio.analyze();
  if (data) {
    visual.pushAudioData(data);
    updateMeters(data);
    if (data.transient) triggerBeatFlash();
  }

  requestAnimationFrame(analyseLoop);
}

/* ═══════════════════════════════════════════════════════
   Theme switching
═══════════════════════════════════════════════════════ */
themeSel.addEventListener('click', e => {
  const btn = e.target.closest('.theme-btn');
  if (!btn) return;

  const key = btn.dataset.theme;
  if (key === currentTheme) return;

  currentTheme = key;
  visual.setTheme(key);
  setThemeUI(key);
});

function setThemeUI(key) {
  // Active button styling
  themeSel.querySelectorAll('.theme-btn').forEach(b => {
    const isActive = b.dataset.theme === key;
    b.classList.toggle('active', isActive);
    b.setAttribute('aria-selected', isActive);
  });

  // Theme badge text
  themeBadge.textContent = THEME_NAMES[key] ?? key;

  // CSS accent variable on body
  document.body.setAttribute('data-theme', key);
}

/* ═══════════════════════════════════════════════════════
   Recording
═══════════════════════════════════════════════════════ */
recordBtn.addEventListener('click', () => {
  if (!exporter) {
    showToast('Start the mic first to record with audio.');
    return;
  }
  if (exporter.isRecording) {
    exporter.stopRecording();
  } else {
    exporter.startRecording();
  }
});

function initExporter() {
  exporter = new ExportEngine(canvas, audio.stream);

  exporter.onStart = () => {
    recordBtn.classList.add('recording');
    recBadge.hidden = false;
    showToast('Recording… 15 s clip');
  };

  exporter.onStop = () => {
    recordBtn.classList.remove('recording');
    recBadge.hidden = true;
  };

  exporter.onTick = remaining => {
    const secs = Math.ceil(remaining / 1000);
    recTimer.textContent = `0:${String(secs).padStart(2, '0')}`;
  };

  exporter.onComplete = (url, name) => {
    lastExportUrl  = url;
    lastExportName = name;
    exportBtn.disabled = false;
    showToast('Clip ready — tap Export to save');
  };

  exporter.onError = err => {
    recordBtn.classList.remove('recording');
    recBadge.hidden = true;
    showToast('Recording failed: ' + err.message);
    console.error(err);
  };
}

/* ═══════════════════════════════════════════════════════
   Export
═══════════════════════════════════════════════════════ */
exportBtn.addEventListener('click', () => {
  if (lastExportUrl && lastExportName) {
    triggerDownload(lastExportUrl, lastExportName);
    showToast('Downloading clip…');
  }
});

/* ═══════════════════════════════════════════════════════
   UI helpers
═══════════════════════════════════════════════════════ */
function updateMeters(data) {
  setMeter(meterBass, data.bass);
  setMeter(meterMid,  data.mid);
  setMeter(meterHigh, data.high);

  if (data.bpm && data.bpm > 0) {
    bpmValue.textContent = data.bpm;
    // Map 60-180 BPM to 0-1 arc fill
    const t = Math.min(1, Math.max(0, (data.bpm - 60) / 120));
    setBPMRing(t);
  }
}

function setMeter(el, value) {
  el.style.height = Math.min(100, value * 100) + '%';
}

function setBPMRing(t) {
  // stroke-dashoffset: 0 = full, CIRC = empty
  bpmArc.style.strokeDashoffset = (BPM_CIRC * (1 - t)).toFixed(1);
}

function triggerBeatFlash() {
  beatFlash.classList.remove('flash');
  void beatFlash.offsetWidth; // force reflow
  beatFlash.classList.add('flash');
}

function showToast(msg) {
  clearTimeout(toastTimeout);
  toast.textContent = msg;
  toast.classList.add('show');
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 3200);
}

