/**
 * Analysis Engine
 * Processes track meter data from Ableton and generates alerts.
 * Works in both live (OSC) and simulation modes.
 */

const CLIP_THRESHOLD_DB = -0.1;       // anything at/above this is clipping
const WARN_THRESHOLD_DB = -3.0;       // yellow warning zone
const LOW_SIGNAL_THRESHOLD_DB = -40;  // suspiciously silent track
const GAIN_STAGING_TARGET_DB = -18;   // ideal RMS target (headroom)
const GAIN_STAGING_TOLERANCE = 6;     // +/- dB around target before warning

// Rolling window (samples) for sustained-clip detection (avoid one-shot false positives)
const CLIP_SUSTAIN_SAMPLES = 3;
const WARN_SUSTAIN_SAMPLES = 5;

class TrackState {
  constructor(index, name) {
    this.index = index;
    this.name = name;
    this.peakDb = -Infinity;
    this.rmsDb = -Infinity;
    this.clipHistory = [];   // last N peak readings
    this.warnHistory = [];
    this.isMuted = false;
    this.isSolo = false;
    this.volume = 1.0;       // 0.0–1.0 (Ableton fader scale)
    this.pan = 0;            // -1 to 1
    this.hasClipLatch = false;
    this.lastAlertTime = 0;
  }

  update(peakDb, rmsDb) {
    this.peakDb = peakDb;
    this.rmsDb = rmsDb;
    this.clipHistory.push(peakDb >= CLIP_THRESHOLD_DB);
    this.warnHistory.push(peakDb >= WARN_THRESHOLD_DB);
    if (this.clipHistory.length > CLIP_SUSTAIN_SAMPLES) this.clipHistory.shift();
    if (this.warnHistory.length > WARN_SUSTAIN_SAMPLES) this.warnHistory.shift();
    if (peakDb >= CLIP_THRESHOLD_DB) this.hasClipLatch = true;
  }

  isClipping() {
    return this.clipHistory.length >= CLIP_SUSTAIN_SAMPLES &&
      this.clipHistory.every(Boolean);
  }

  isWarning() {
    return this.warnHistory.length >= WARN_SUSTAIN_SAMPLES &&
      this.warnHistory.every(Boolean);
  }

  isLowSignal() {
    return this.rmsDb < LOW_SIGNAL_THRESHOLD_DB && !this.isMuted;
  }

  gainStagingStatus() {
    if (this.isMuted || this.rmsDb === -Infinity) return 'unknown';
    const diff = this.rmsDb - GAIN_STAGING_TARGET_DB;
    if (diff > GAIN_STAGING_TOLERANCE) return 'hot';
    if (diff < -GAIN_STAGING_TOLERANCE) return 'low';
    return 'good';
  }

  clearClipLatch() {
    this.hasClipLatch = false;
    this.clipHistory = [];
  }
}

class AnalysisEngine {
  constructor() {
    this.tracks = new Map();   // index -> TrackState
    this.masterPeakDb = -Infinity;
    this.masterRmsDb = -Infinity;
    this.alertCooldowns = new Map(); // alertKey -> timestamp
    this.ALERT_COOLDOWN_MS = 4000;
  }

  getOrCreateTrack(index, name) {
    if (!this.tracks.has(index)) {
      this.tracks.set(index, new TrackState(index, name || `Track ${index + 1}`));
    }
    return this.tracks.get(index);
  }

  updateTrack(index, name, peakDb, rmsDb) {
    const track = this.getOrCreateTrack(index, name);
    track.update(peakDb, rmsDb);
    return track;
  }

  updateMaster(peakDb, rmsDb) {
    this.masterPeakDb = peakDb;
    this.masterRmsDb = rmsDb;
  }

  setTrackMeta(index, meta) {
    const track = this.getOrCreateTrack(index, meta.name);
    Object.assign(track, meta);
  }

  canAlert(key) {
    const now = Date.now();
    const last = this.alertCooldowns.get(key) || 0;
    if (now - last >= this.ALERT_COOLDOWN_MS) {
      this.alertCooldowns.set(key, now);
      return true;
    }
    return false;
  }

  /**
   * Run a full analysis pass and return an array of alert objects.
   */
  analyze() {
    const alerts = [];
    const now = Date.now();

    // Master bus check
    if (this.masterPeakDb >= CLIP_THRESHOLD_DB && this.canAlert('master_clip')) {
      alerts.push({
        id: `master_clip_${now}`,
        severity: 'critical',
        category: 'clipping',
        target: 'Master',
        title: 'Master bus is clipping!',
        message: `Master is hitting ${this.masterPeakDb.toFixed(1)} dBFS. Lower your track volumes or add a limiter on the master.`,
        action: 'Lower master fader or add a peak limiter (e.g. Ableton\'s Limiter at -0.1 dB ceiling).',
        timestamp: now,
      });
    }

    if (this.masterPeakDb >= WARN_THRESHOLD_DB && this.masterPeakDb < CLIP_THRESHOLD_DB && this.canAlert('master_warn')) {
      alerts.push({
        id: `master_warn_${now}`,
        severity: 'warning',
        category: 'levels',
        target: 'Master',
        title: 'Master bus is very hot',
        message: `Master is at ${this.masterPeakDb.toFixed(1)} dBFS — leaving less than ${Math.abs(this.masterPeakDb).toFixed(1)} dB of headroom.`,
        action: 'Aim for -6 dBFS peak on your master for a healthy mix.',
        timestamp: now,
      });
    }

    // Per-track checks
    for (const [, track] of this.tracks) {
      if (track.isMuted) continue;

      if (track.isClipping() && this.canAlert(`clip_${track.index}`)) {
        alerts.push({
          id: `clip_${track.index}_${now}`,
          severity: 'critical',
          category: 'clipping',
          target: track.name,
          title: `${track.name} is clipping`,
          message: `Peak at ${track.peakDb.toFixed(1)} dBFS. Digital clipping causes harsh distortion.`,
          action: 'Lower the channel fader or reduce gain at the source. Use a gain utility before effects.',
          timestamp: now,
        });
      } else if (track.isWarning() && this.canAlert(`warn_${track.index}`)) {
        alerts.push({
          id: `warn_${track.index}_${now}`,
          severity: 'warning',
          category: 'levels',
          target: track.name,
          title: `${track.name} is peaking high`,
          message: `Consistent peaks near ${track.peakDb.toFixed(1)} dBFS. Getting close to clipping.`,
          action: 'Pull back the fader ~3 dB for more headroom.',
          timestamp: now,
        });
      }

      const gsStatus = track.gainStagingStatus();
      if (gsStatus === 'hot' && this.canAlert(`gs_hot_${track.index}`)) {
        alerts.push({
          id: `gs_hot_${track.index}_${now}`,
          severity: 'info',
          category: 'gain-staging',
          target: track.name,
          title: `${track.name}: gain staging is hot`,
          message: `RMS is ${track.rmsDb.toFixed(1)} dB — ideal is around -18 dBFS for good headroom.`,
          action: 'Reduce the input gain or channel fader to hit ~-18 dBFS average.',
          timestamp: now,
        });
      }

      if (track.isLowSignal() && this.canAlert(`low_${track.index}`)) {
        alerts.push({
          id: `low_${track.index}_${now}`,
          severity: 'info',
          category: 'signal',
          target: track.name,
          title: `${track.name}: very low signal`,
          message: `Signal barely above noise floor (${track.rmsDb.toFixed(1)} dBFS RMS). Is this track supposed to be active?`,
          action: 'Check if the track is playing correctly, or mute it to reduce CPU.',
          timestamp: now,
        });
      }
    }

    return alerts;
  }

  getSnapshot() {
    const trackList = [];
    for (const [, t] of this.tracks) {
      trackList.push({
        index: t.index,
        name: t.name,
        peakDb: isFinite(t.peakDb) ? parseFloat(t.peakDb.toFixed(2)) : null,
        rmsDb: isFinite(t.rmsDb) ? parseFloat(t.rmsDb.toFixed(2)) : null,
        isClipping: t.isClipping(),
        isWarning: t.isWarning(),
        hasClipLatch: t.hasClipLatch,
        isMuted: t.isMuted,
        isSolo: t.isSolo,
        gainStagingStatus: t.gainStagingStatus(),
      });
    }
    return {
      master: {
        peakDb: isFinite(this.masterPeakDb) ? parseFloat(this.masterPeakDb.toFixed(2)) : null,
        rmsDb: isFinite(this.masterRmsDb) ? parseFloat(this.masterRmsDb.toFixed(2)) : null,
        isClipping: this.masterPeakDb >= CLIP_THRESHOLD_DB,
        isWarning: this.masterPeakDb >= WARN_THRESHOLD_DB,
      },
      tracks: trackList,
    };
  }

  clearClipLatch(index) {
    if (index === 'master') {
      this.masterHasClipLatch = false;
    } else if (this.tracks.has(index)) {
      this.tracks.get(index).clearClipLatch();
    }
  }
}

module.exports = { AnalysisEngine, CLIP_THRESHOLD_DB, WARN_THRESHOLD_DB, GAIN_STAGING_TARGET_DB };
