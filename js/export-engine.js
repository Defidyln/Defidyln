/**
 * ExportEngine — captures the WebGL canvas (+ optional audio track)
 * with MediaRecorder and offers the result as a downloadable clip.
 *
 * Clip duration: 15 s (configurable via `durationMs`).
 * Output: WebM (VP8/VP9 depending on browser).
 */
export class ExportEngine {
  /**
   * @param {HTMLCanvasElement} canvas      — the Three.js canvas
   * @param {MediaStream|null}  audioStream — optional mic stream to mux in
   */
  constructor(canvas, audioStream = null) {
    this._canvas      = canvas;
    this._audioStream = audioStream;
    this._recorder    = null;
    this._chunks      = [];
    this._isRecording = false;
    this._timer       = null;
    this._startTime   = 0;

    this.durationMs  = 15_000;  // 15 seconds
    this.onStart     = null;    // () => void
    this.onStop      = null;    // () => void
    this.onTick      = null;    // (remainingMs) => void
    this.onComplete  = null;    // (blobUrl, fileName) => void
    this.onError     = null;    // (err) => void
  }

  /* ─── Public API ──────────────────────────────────── */

  get isRecording() { return this._isRecording; }

  /** Begin recording. Safe to call even if already recording (ignored). */
  startRecording() {
    if (this._isRecording) return;

    try {
      const stream = this._buildStream();
      if (!stream) return;

      const mimeType = this._chooseMimeType();
      const options  = mimeType ? { mimeType, videoBitsPerSecond: 4_000_000 } : {};

      this._recorder = new MediaRecorder(stream, options);
      this._chunks   = [];

      this._recorder.ondataavailable = e => {
        if (e.data && e.data.size > 0) this._chunks.push(e.data);
      };

      this._recorder.onstop = () => this._finalise();
      this._recorder.onerror = e => {
        this._isRecording = false;
        this.onError?.(e.error ?? new Error('MediaRecorder error'));
      };

      this._recorder.start(200); // collect chunks every 200 ms
      this._isRecording = true;
      this._startTime   = performance.now();
      this.onStart?.();

      // Countdown timer
      this._timer = setInterval(() => {
        const elapsed   = performance.now() - this._startTime;
        const remaining = Math.max(0, this.durationMs - elapsed);
        this.onTick?.(remaining);
        if (remaining <= 0) this.stopRecording();
      }, 250);

    } catch (err) {
      this.onError?.(err);
    }
  }

  /** Stop recording early (the finalise callback will still fire). */
  stopRecording() {
    if (!this._isRecording) return;
    clearInterval(this._timer);
    this._isRecording = false;
    if (this._recorder && this._recorder.state !== 'inactive') {
      this._recorder.stop();
    }
    this.onStop?.();
  }

  /* ─── Private helpers ─────────────────────────────── */

  _buildStream() {
    const tracks = [];

    // Video track from canvas
    if (typeof this._canvas.captureStream === 'function') {
      const videoStream = this._canvas.captureStream(30);
      videoStream.getVideoTracks().forEach(t => tracks.push(t));
    } else {
      this.onError?.(new Error('canvas.captureStream() not supported in this browser.'));
      return null;
    }

    // Audio track (best-effort — silently skip if unavailable)
    if (this._audioStream) {
      const audioTracks = this._audioStream.getAudioTracks();
      if (audioTracks.length > 0) tracks.push(audioTracks[0]);
    }

    return new MediaStream(tracks);
  }

  _chooseMimeType() {
    const candidates = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
      'video/mp4',
    ];
    return candidates.find(m => MediaRecorder.isTypeSupported(m)) ?? '';
  }

  _finalise() {
    if (this._chunks.length === 0) return;

    const blob     = new Blob(this._chunks, { type: 'video/webm' });
    const url      = URL.createObjectURL(blob);
    const fileName = `sonic-world-${Date.now()}.webm`;

    this.onComplete?.(url, fileName);

    // Auto-revoke after 5 minutes to free memory
    setTimeout(() => URL.revokeObjectURL(url), 300_000);
  }
}

/**
 * Trigger a browser download given a blob URL and filename.
 * Call this from onComplete to let the user save the clip.
 */
export function triggerDownload(url, fileName) {
  const a    = document.createElement('a');
  a.href     = url;
  a.download = fileName;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  requestAnimationFrame(() => document.body.removeChild(a));
}
