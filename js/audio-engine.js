/**
 * AudioEngine — real-time microphone analysis
 * Extracts bass / mid / high energy, BPM, and transient (beat) events
 * via the Web Audio API AnalyserNode.
 */
export class AudioEngine {
  constructor() {
    this.audioContext = null;
    this.analyser     = null;
    this.source       = null;
    this.stream       = null;
    this.isRunning    = false;

    // Shared typed arrays (allocated after context is ready)
    this.freqData = null;
    this.timeData = null;

    // Smoothed output values
    this.bass   = 0;
    this.mid    = 0;
    this.high   = 0;
    this.volume = 0;

    // BPM state
    this._peaks       = [];
    this._lastPeakT   = 0;
    this._bpmSmoothed = 120;
    this._energyBuf   = new Float32Array(60); // ~1 s history at 60 fps
    this._eBufIdx     = 0;

    // Transient state
    this._transient      = false;
    this._transientTimer = 0;
  }

  /* ─── Public API ──────────────────────────────────── */

  /** Request mic, build audio graph. Throws if permission denied. */
  async start() {
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      video: false,
    });

    this.audioContext = new (window.AudioContext || window.webkitAudioContext)();

    // Resume context if suspended (required after user gesture on Safari)
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }

    this.analyser = this.audioContext.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.75;

    this.source = this.audioContext.createMediaStreamSource(this.stream);
    this.source.connect(this.analyser);

    const len = this.analyser.frequencyBinCount;
    this.freqData = new Uint8Array(len);
    this.timeData = new Uint8Array(this.analyser.fftSize);

    this.isRunning = true;
  }

  stop() {
    this.isRunning = false;
    if (this.stream) this.stream.getTracks().forEach(t => t.stop());
    if (this.audioContext) this.audioContext.close();
    this.stream = this.audioContext = this.analyser = this.source = null;
  }

  /**
   * Call once per animation frame.
   * Returns an AudioData object (or null if not running).
   */
  analyze() {
    if (!this.isRunning) return null;

    this.analyser.getByteFrequencyData(this.freqData);
    this.analyser.getByteTimeDomainData(this.timeData);

    const rawBass   = this._range(20,  250);
    const rawMid    = this._range(250, 4000);
    const rawHigh   = this._range(4000, 16000);
    const rawVolume = this._range(20,  16000);

    const a = 0.25; // smoothing alpha (higher = snappier)
    this.bass   = this.bass   * (1 - a) + rawBass   * a;
    this.mid    = this.mid    * (1 - a) + rawMid    * a;
    this.high   = this.high   * (1 - a) + rawHigh   * a;
    this.volume = this.volume * (1 - a) + rawVolume * a;

    const now = performance.now() / 1000;
    const { bpm, transient } = this._detectBPM(rawBass, now);

    return {
      bass:      this.bass,
      mid:       this.mid,
      high:      this.high,
      volume:    this.volume,
      rawBass,
      bpm,
      transient,
      spectrum:  this.freqData,
      waveform:  this.timeData,
    };
  }

  /* ─── Private helpers ─────────────────────────────── */

  /** Average normalised energy in Hz range [lo, hi]. Returns 0-1. */
  _range(loHz, hiHz) {
    const nyquist  = this.audioContext.sampleRate / 2;
    const len      = this.freqData.length;
    const startIdx = Math.max(0, Math.round((loHz / nyquist) * len));
    const endIdx   = Math.min(len - 1, Math.round((hiHz / nyquist) * len));
    if (endIdx <= startIdx) return 0;

    let sum = 0;
    for (let i = startIdx; i <= endIdx; i++) sum += this.freqData[i];
    return sum / ((endIdx - startIdx + 1) * 255);
  }

  /**
   * Adaptive threshold beat detector.
   * Compares instantaneous bass energy to a running mean + spread.
   * When a peak is confirmed, interval history drives a BPM estimate.
   */
  _detectBPM(bassEnergy, now) {
    this._energyBuf[this._eBufIdx] = bassEnergy;
    this._eBufIdx = (this._eBufIdx + 1) % this._energyBuf.length;

    // Online mean and variance
    let sum = 0, sum2 = 0;
    for (let i = 0; i < this._energyBuf.length; i++) {
      const v = this._energyBuf[i];
      sum  += v;
      sum2 += v * v;
    }
    const n   = this._energyBuf.length;
    const avg = sum / n;
    const std = Math.sqrt(Math.max(0, sum2 / n - avg * avg));
    const threshold = avg + std * 1.3;

    let transient = false;

    if (
      bassEnergy > threshold &&
      bassEnergy > 0.08 &&
      now - this._lastPeakT > 0.22 // min 270 ms between peaks (~222 BPM max)
    ) {
      transient = true;
      this._lastPeakT = now;
      this._peaks.push(now);

      // Discard peaks older than 12 s
      const cutoff = now - 12;
      this._peaks = this._peaks.filter(t => t > cutoff);

      if (this._peaks.length >= 4) {
        this._updateBPM();
      }
    }

    return { bpm: Math.round(this._bpmSmoothed), transient };
  }

  _updateBPM() {
    const intervals = [];
    for (let i = 1; i < this._peaks.length; i++) {
      intervals.push(this._peaks[i] - this._peaks[i - 1]);
    }

    // Median interval (more robust than mean)
    const sorted = [...intervals].sort((a, b) => a - b);
    const med    = sorted[Math.floor(sorted.length / 2)];

    // Reject outliers > 60% away from median
    const clean = intervals.filter(x => Math.abs(x - med) < med * 0.6);
    if (clean.length < 2) return;

    const avgInterval = clean.reduce((a, b) => a + b, 0) / clean.length;
    let rawBPM = 60 / avgInterval;

    // Normalise into 60-180 BPM range via doubling/halving
    while (rawBPM < 60)  rawBPM *= 2;
    while (rawBPM > 180) rawBPM /= 2;

    if (rawBPM > 55 && rawBPM < 185) {
      this._bpmSmoothed = this._bpmSmoothed * 0.75 + rawBPM * 0.25;
    }
  }
}
