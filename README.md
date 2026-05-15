# Ableton ADHD Mix Assistant

A real-time mixing companion for Ableton Live, designed as an **accessibility tool** for producers with ADHD or anyone who wants a focused 1% edge while creating.

Works out-of-the-box in **simulation mode** — no Ableton required to explore the UI. Plug in [AbletonOSC](https://github.com/ideoforms/AbletonOSC) to get live data from your actual session.

---

## What it does

| Feature | Description |
|---|---|
| **Level Meters** | Real-time peak + RMS meters for every track and the master bus |
| **Clip Detection** | Instant alert when any track or the master starts clipping |
| **Gain Staging Advisor** | Flags tracks whose RMS is too hot or too quiet vs the -18 dBFS target |
| **Smart Alert Feed** | Severity-coded (🔴 critical / 🟡 warning / ℹ️ info) alerts with actionable steps |
| **Context Tips** | 40+ curated mixing + ADHD productivity tips, auto-rotated and triggered by live events |
| **Focus Mode** | Hides the right panel — press `F` or the button. Less visual noise. |
| **Pomodoro Timer** | Built-in configurable work/break timer with audio chimes and automatic ADHD tips at phase changes |
| **Session Checklist** | Persistent per-session checklist (gain staging, mono check, HPF, reference tracks, etc.) |
| **Audio Cues** | Subtle tone alerts for clipping events (configurable in Settings) |
| **Keyboard Shortcuts** | `F` = Focus Mode, `T` = Next Tip, `Esc` = Close Modal |

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Start the server

```bash
npm start
```

### 3. Open the dashboard

[http://localhost:3000](http://localhost:3000)

The dashboard starts in **simulation mode** — it drives 10 fake tracks with realistic level data so you can explore everything without opening Ableton.

---

## Connecting to Ableton Live (optional but recommended)

### Install AbletonOSC

AbletonOSC is a free, open-source Ableton Remote Script that exposes Live's internals over OSC (UDP).

1. Download the latest release: [github.com/ideoforms/AbletonOSC](https://github.com/ideoforms/AbletonOSC/releases)
2. Copy the `AbletonOSC` folder into your Ableton MIDI Remote Scripts directory:
   - **macOS**: `~/Music/Ableton/User Library/Remote Scripts/`
   - **Windows**: `C:\Users\<you>\Documents\Ableton\User Library\Remote Scripts\`
3. In Ableton: **Preferences → MIDI → Control Surface** → select `AbletonOSC`
4. Restart the MIDI Assistant server (`npm start`)
5. The header badge will change from **Simulating** to **Ableton Live** ✅

> The server listens for OSC on UDP port `11001` and sends commands to Ableton on port `11000` — these are AbletonOSC's defaults. No extra configuration needed.

---

## Architecture

```
Ableton Live
    │
    ▼ OSC (UDP 11000/11001)
AbletonOSC Remote Script
    │
    ▼
server/oscBridge.js        — OSC receiver & command sender
    │
    ▼
server/analysisEngine.js   — Clipping, gain staging, signal analysis
    │
server/tipsEngine.js       — Context-aware tip selection + rotation
    │
server/simulator.js        — Realistic fake data when Ableton is offline
    │
    ▼ WebSocket (port 3000)
app.js + index.html        — Browser dashboard (meters, alerts, tips, pomodoro)
```

---

## ADHD-Specific Design Decisions

- **High-contrast dark theme** — reduces eye strain and visual clutter
- **Color-coded severity** — red/yellow/green at a glance, no reading required
- **Alert cooldowns** — same issue won't fire again for 4 seconds (prevents alert overwhelm)
- **Focus Mode** — strips the UI down to meters + alerts only (keyboard: `F`)
- **Pomodoro timer** — enforces structured work/break cycles, fires ADHD tips at breaks
- **Session checklist** — externalizes working memory; persistent across page reloads
- **Ambient tip rotation** — a fresh tip every 45 seconds, never the same twice in a row
- **Audio cues** — non-verbal feedback for clipping without having to look at the screen
- **Reduce Motion mode** — disables all CSS animations for sensory sensitivity

---

## Settings

Open with the **⚙️** button or `Esc`:

- Dark mode / High contrast / Reduce motion
- Sound alerts for critical events (clipping) and warnings
- Maximum alerts shown in the feed
- Reset session timer

All settings persist in `localStorage`.

---

## Extending

### Adding tips

Edit `server/tipsEngine.js`. Each tip is:

```js
{
  title: "Short, scannable headline",
  body: "The full explanation — 2–4 sentences.",
  tags: ["category", "difficulty"],
}
```

Add to any existing category array or create a new one.

### Adding alert types

Edit `server/analysisEngine.js` → `analyze()`. Each alert returns:

```js
{
  id: 'unique_string',
  severity: 'critical' | 'warning' | 'info',
  category: 'clipping' | 'gain-staging' | 'levels' | 'signal' | 'adhd',
  target: 'Track name or Master',
  title: 'Short alert title',
  message: 'What is happening',
  action: 'What to do about it',
  timestamp: Date.now(),
}
```

### Adding OSC subscriptions

Edit `server/oscBridge.js` → `_subscribeToMeters()` and `_handleMessage()` to tap into more AbletonOSC routes (EQ parameters, clip names, scene names, etc.).
