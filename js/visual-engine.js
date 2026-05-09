/**
 * VisualEngine — owns the Three.js renderer, scene, and camera.
 * Delegates scene construction / animation to a pluggable theme class.
 */

import * as THREE from 'three';
import { CyberWorldTheme  } from './themes.js';
import { AlienJungleTheme } from './themes.js';
import { DreamscapeTheme  } from './themes.js';
import { Y2KTheme         } from './themes.js';
import { XeltrexTheme     } from './themes.js';

const THEME_MAP = {
  cyber:      CyberWorldTheme,
  jungle:     AlienJungleTheme,
  dreamscape: DreamscapeTheme,
  y2k:        Y2KTheme,
  xeltrex:    XeltrexTheme,
};

export const THEME_NAMES = {
  cyber:      'Cyber World',
  jungle:     'Alien Jungle',
  dreamscape: 'Dreamscape',
  y2k:        'Nostalgic Y2K',
  xeltrex:    'Xeltrex Mode',
};

export class VisualEngine {
  constructor(canvas) {
    this._canvas   = canvas;
    this._renderer = null;
    this._scene    = null;
    this._camera   = null;
    this._clock    = new THREE.Clock();
    this._raf      = null;

    this._activeTheme   = null;
    this._themeKey      = 'cyber';
    this._pendingTheme  = null;  // set during transition
    this._transitioning = false;

    this._audioData = null; // latest audio snapshot
  }

  /* ─── Lifecycle ──────────────────────────────────── */

  init() {
    // Renderer
    this._renderer = new THREE.WebGLRenderer({
      canvas:               this._canvas,
      antialias:            true,
      alpha:                false,
      preserveDrawingBuffer: true,  // required for canvas.captureStream()
    });
    this._renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this._renderer.setSize(window.innerWidth, window.innerHeight);
    this._renderer.outputColorSpace = THREE.SRGBColorSpace;
    this._renderer.toneMapping      = THREE.ACESFilmicToneMapping;
    this._renderer.toneMappingExposure = 1.1;

    // Scene + camera
    this._scene  = new THREE.Scene();
    this._camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 500);

    // Resize handler
    window.addEventListener('resize', this._onResize.bind(this));

    // Load initial theme
    this._loadTheme('cyber');

    // Start loop
    this._animate();
  }

  dispose() {
    cancelAnimationFrame(this._raf);
    window.removeEventListener('resize', this._onResize.bind(this));
    if (this._activeTheme) this._activeTheme.teardown();
    this._renderer.dispose();
  }

  /* ─── Theme switching ────────────────────────────── */

  setTheme(key) {
    if (!THEME_MAP[key] || key === this._themeKey) return;
    this._themeKey = key;
    this._loadTheme(key);
  }

  _loadTheme(key) {
    if (this._activeTheme) {
      this._activeTheme.teardown();
      this._activeTheme = null;
    }

    const ThemeClass   = THEME_MAP[key];
    this._activeTheme  = new ThemeClass(this._scene, this._camera, this._renderer);
    this._activeTheme.setup();
  }

  /* ─── Audio data ─────────────────────────────────── */

  pushAudioData(data) {
    this._audioData = data;
  }

  /* ─── Render loop ────────────────────────────────── */

  _animate() {
    this._raf = requestAnimationFrame(this._animate.bind(this));

    const t = this._clock.getElapsedTime();

    if (this._activeTheme) {
      const audio = this._audioData || _silence();
      this._activeTheme.update(audio, t);
    }

    this._renderer.render(this._scene, this._camera);
  }

  /* ─── Resize ─────────────────────────────────────── */

  _onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this._camera.aspect = w / h;
    this._camera.updateProjectionMatrix();
    this._renderer.setSize(w, h);
  }

  /* ─── Accessors ──────────────────────────────────── */

  get canvas()   { return this._canvas; }
  get renderer() { return this._renderer; }
}

/* Silent audio stub so themes don't crash before mic is active */
function _silence() {
  return {
    bass: 0, mid: 0, high: 0, volume: 0, rawBass: 0,
    bpm: 120, transient: false,
    spectrum: new Uint8Array(1024),
    waveform:  new Uint8Array(2048),
  };
}
