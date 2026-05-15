/**
 * Ableton ADHD Assistant — Server
 * Serves the web dashboard and manages the real-time data pipeline.
 *
 * Architecture:
 *   Ableton → AbletonOSC → OSCBridge → AnalysisEngine → WebSocket → Browser
 *   (or: Simulator → AnalysisEngine → WebSocket → Browser when offline)
 */

const express = require('express');
const http = require('http');
const path = require('path');
const { WebSocketServer } = require('ws');

const { AnalysisEngine } = require('./analysisEngine');
const { TipsEngine } = require('./tipsEngine');
const { OSCBridge } = require('./oscBridge');
const { Simulator } = require('./simulator');

const PORT = 3000;
const TICK_INTERVAL_MS = 80;    // ~12.5 fps meter updates
const ANALYSIS_INTERVAL_MS = 500;
const TIP_INTERVAL_MS = 45000;  // new ambient tip every 45s

// ─── App ─────────────────────────────────────────────────────────────────────

const app = express();
app.use(express.static(path.join(__dirname, '..')));
app.use(express.json());

// REST: get a tip on demand
app.get('/api/tip', (req, res) => {
  const { category } = req.query;
  res.json({ tip: tipsEngine.getTip(category) });
});

// REST: clear clip latch on a track
app.post('/api/clear-clip', (req, res) => {
  const { index } = req.body;
  analysisEngine.clearClipLatch(index);
  res.json({ ok: true });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// ─── Engines ─────────────────────────────────────────────────────────────────

const analysisEngine = new AnalysisEngine();
const tipsEngine = new TipsEngine();
const oscBridge = new OSCBridge();
const simulator = new Simulator();

let oscActive = false;
let sessionStartTime = Date.now();
let currentBpm = 120;
let isPlaying = false;
let pomodoroState = null; // { startTime, workMs, breakMs, phase }

// ─── OSC Bridge wiring ────────────────────────────────────────────────────────

let oscDataReceived = false;
const OSC_TIMEOUT_MS = 5000; // switch back to sim if no data for 5s
let oscDataTimer = null;

function markOscLive() {
  if (!oscActive) {
    oscActive = true;
    broadcast({ type: 'oscStatus', connected: true });
    console.log('[Server] Ableton live data detected — disabling simulator');
  }
  // Reset timeout watchdog
  clearTimeout(oscDataTimer);
  oscDataTimer = setTimeout(() => {
    oscActive = false;
    broadcast({ type: 'oscStatus', connected: false });
    console.log('[Server] No OSC data for 5s — falling back to simulator');
  }, OSC_TIMEOUT_MS);
}

oscBridge.on('connected', () => {
  // UDP port is open; don't mark as live until we actually receive data
  console.log('[Server] OSC bridge ready — waiting for Ableton data...');
  oscBridge.requestSongInfo();
});

oscBridge.on('disconnected', () => {
  oscActive = false;
  clearTimeout(oscDataTimer);
  broadcast({ type: 'oscStatus', connected: false });
  console.log('[Server] OSC bridge error — using simulator');
});

oscBridge.on('trackMeter', ({ index, peakDb, rmsDb }) => {
  markOscLive();
  analysisEngine.updateTrack(index, null, peakDb, rmsDb);
});

oscBridge.on('masterMeter', ({ peakDb, rmsDb }) => {
  markOscLive();
  analysisEngine.updateMaster(peakDb, rmsDb);
});

oscBridge.on('trackName', ({ index, name }) => {
  analysisEngine.setTrackMeta(index, { name });
});

oscBridge.on('trackMute', ({ index, isMuted }) => {
  analysisEngine.setTrackMeta(index, { isMuted });
});

oscBridge.on('playState', ({ isPlaying: playing }) => {
  isPlaying = playing;
  broadcast({ type: 'playState', isPlaying });
});

oscBridge.on('tempo', ({ bpm }) => {
  currentBpm = bpm;
  broadcast({ type: 'tempo', bpm });
});

// ─── WebSocket ────────────────────────────────────────────────────────────────

function broadcast(data) {
  const str = JSON.stringify(data);
  for (const client of wss.clients) {
    if (client.readyState === 1) client.send(str);
  }
}

wss.on('connection', (ws) => {
  console.log('[WS] Client connected');

  // Send initial state
  ws.send(JSON.stringify({
    type: 'init',
    oscConnected: oscActive,
    sessionStartTime,
    bpm: currentBpm,
    isPlaying,
    pomodoroState,
    tipCount: tipsEngine.getTipCount(),
    snapshot: analysisEngine.getSnapshot(),
    tip: tipsEngine.getNextTip(),
  }));

  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw);
      handleClientMessage(ws, msg);
    } catch (_) {}
  });

  ws.on('close', () => console.log('[WS] Client disconnected'));
});

function handleClientMessage(ws, msg) {
  switch (msg.type) {
    case 'requestTip': {
      const tip = tipsEngine.getTip(msg.category);
      ws.send(JSON.stringify({ type: 'tip', tip, requested: true }));
      break;
    }
    case 'clearClip': {
      analysisEngine.clearClipLatch(msg.index);
      broadcast({ type: 'snapshot', data: analysisEngine.getSnapshot() });
      break;
    }
    case 'startPomodoro': {
      pomodoroState = {
        startTime: Date.now(),
        workMs: (msg.workMinutes || 25) * 60000,
        breakMs: (msg.breakMinutes || 5) * 60000,
        phase: 'work',
      };
      broadcast({ type: 'pomodoroState', state: pomodoroState });
      break;
    }
    case 'stopPomodoro': {
      pomodoroState = null;
      broadcast({ type: 'pomodoroState', state: null });
      break;
    }
    case 'resetSession': {
      sessionStartTime = Date.now();
      broadcast({ type: 'sessionReset', sessionStartTime });
      break;
    }
  }
}

// ─── Main Loop ────────────────────────────────────────────────────────────────

let tickCount = 0;

setInterval(() => {
  tickCount++;

  if (!oscActive) {
    // Feed simulator data into analysis engine
    const frame = simulator.tick();

    // On first few ticks, register all tracks
    if (tickCount === 1) {
      for (const t of simulator.getDemoTrackMeta()) {
        analysisEngine.getOrCreateTrack(t.index, t.name);
      }
    }

    for (const t of frame.tracks) {
      if (isFinite(t.peakDb)) {
        analysisEngine.updateTrack(t.index, t.name, t.peakDb, t.rmsDb);
      }
    }
    analysisEngine.updateMaster(frame.master.peakDb, frame.master.rmsDb);
  }

  // Broadcast meter snapshot
  const snapshot = analysisEngine.getSnapshot();
  broadcast({ type: 'snapshot', data: snapshot });

}, TICK_INTERVAL_MS);

// Analysis pass (alerts)
setInterval(() => {
  const alerts = analysisEngine.analyze();
  if (alerts.length > 0) {
    broadcast({ type: 'alerts', alerts });

    // Attach a relevant tip to the first alert
    const firstAlert = alerts[0];
    const tip = tipsEngine.getTip(firstAlert.category);
    broadcast({ type: 'tip', tip, triggeredBy: firstAlert.category });
  }
}, ANALYSIS_INTERVAL_MS);

// Ambient tip rotation
setInterval(() => {
  const tip = tipsEngine.getNextTip();
  broadcast({ type: 'tip', tip, ambient: true });
}, TIP_INTERVAL_MS);

// Pomodoro tick
setInterval(() => {
  if (!pomodoroState) return;
  const elapsed = Date.now() - pomodoroState.startTime;
  const phaseDuration = pomodoroState.phase === 'work' ? pomodoroState.workMs : pomodoroState.breakMs;

  if (elapsed >= phaseDuration) {
    const wasWork = pomodoroState.phase === 'work';
    pomodoroState.phase = wasWork ? 'break' : 'work';
    pomodoroState.startTime = Date.now();

    broadcast({
      type: 'pomodoroPhaseChange',
      phase: pomodoroState.phase,
      state: pomodoroState,
    });

    // Fire an ADHD tip at break time
    if (!wasWork) {
      broadcast({ type: 'tip', tip: tipsEngine.getFocusTip(), triggeredBy: 'pomodoro' });
    }
  } else {
    broadcast({
      type: 'pomodoroTick',
      elapsed,
      remaining: phaseDuration - elapsed,
      phase: pomodoroState.phase,
    });
  }
}, 1000);

// ─── Start ────────────────────────────────────────────────────────────────────

server.listen(PORT, () => {
  console.log(`\n┌─────────────────────────────────────────────┐`);
  console.log(`│  Ableton ADHD Assistant                     │`);
  console.log(`│  Dashboard → http://localhost:${PORT}           │`);
  console.log(`│  OSC Bridge → UDP 127.0.0.1:11001           │`);
  console.log(`│  (Simulator active — connect AbletonOSC      │`);
  console.log(`│   to get live data from Ableton)             │`);
  console.log(`└─────────────────────────────────────────────┘\n`);
});

oscBridge.start();

process.on('SIGINT', () => {
  console.log('\n[Server] Shutting down...');
  oscBridge.stop();
  process.exit(0);
});
