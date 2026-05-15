/**
 * Simulator
 * Generates realistic Ableton-like meter data when no OSC connection is active.
 * Lets the tool work out of the box for testing and demos.
 */

const DEMO_TRACKS = [
  { index: 0, name: '🥁 Kick',        baseRms: -20, variance: 8,  clipChance: 0.01 },
  { index: 1, name: '🎼 Snare',       baseRms: -22, variance: 7,  clipChance: 0.005 },
  { index: 2, name: '🎸 Bass',        baseRms: -16, variance: 5,  clipChance: 0.02 },
  { index: 3, name: '🎹 Chords',      baseRms: -24, variance: 6,  clipChance: 0 },
  { index: 4, name: '🎤 Vox Lead',    baseRms: -18, variance: 9,  clipChance: 0.015 },
  { index: 5, name: '🎺 Synth Arp',   baseRms: -26, variance: 5,  clipChance: 0 },
  { index: 6, name: '🪘 Perc',        baseRms: -28, variance: 10, clipChance: 0 },
  { index: 7, name: '🌊 Pad',         baseRms: -30, variance: 4,  clipChance: 0 },
  { index: 8, name: '🎸 Guitar',      baseRms: -14, variance: 6,  clipChance: 0.025 },
  { index: 9, name: '🔊 FX Return A', baseRms: -32, variance: 8,  clipChance: 0 },
];

function gaussianRandom(mean = 0, std = 1) {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return mean + std * Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

class Simulator {
  constructor() {
    this.time = 0;
    this.scenarioCycle = 0;
    this.SCENARIO_INTERVAL = 200; // ticks between injected scenarios
    this.mutedTracks = new Set();
    this.soloedTracks = new Set();
  }

  /**
   * Generate one frame of meter data for all tracks + master.
   */
  tick() {
    this.time++;

    const trackData = DEMO_TRACKS.map(def => {
      const isMuted = this.mutedTracks.has(def.index);
      if (isMuted) {
        return { index: def.index, name: def.name, peakDb: -Infinity, rmsDb: -Infinity, isMuted: true };
      }

      // Simulate transient envelope with some randomness
      const rms = gaussianRandom(def.baseRms, def.variance * 0.3);
      const crest = gaussianRandom(7, 2);  // crest factor: peak above rms
      const peak = rms + Math.max(0, crest);

      // Occasionally inject a clipping scenario
      const isClipping = Math.random() < def.clipChance;
      const finalPeak = isClipping ? gaussianRandom(0.2, 0.5) : Math.min(peak, -0.5);
      const finalRms = Math.min(rms, finalPeak - 0.5);

      return {
        index: def.index,
        name: def.name,
        peakDb: parseFloat(finalPeak.toFixed(2)),
        rmsDb: parseFloat(finalRms.toFixed(2)),
        isMuted: false,
        isSolo: this.soloedTracks.has(def.index),
      };
    });

    // Master is mix of all active tracks (simplified)
    const active = trackData.filter(t => !t.isMuted && isFinite(t.peakDb));
    const masterPeak = active.length
      ? active.reduce((max, t) => Math.max(max, t.peakDb), -Infinity) + gaussianRandom(2, 1)
      : -60;
    const masterRms = active.length
      ? active.reduce((max, t) => Math.max(max, t.rmsDb), -Infinity) + gaussianRandom(1.5, 0.5)
      : -60;

    return {
      tracks: trackData,
      master: {
        peakDb: parseFloat(Math.min(masterPeak, 3).toFixed(2)),
        rmsDb: parseFloat(Math.min(masterRms, 0).toFixed(2)),
      },
    };
  }

  getDemoTrackMeta() {
    return DEMO_TRACKS.map(d => ({
      index: d.index,
      name: d.name,
      isMuted: this.mutedTracks.has(d.index),
      isSolo: this.soloedTracks.has(d.index),
    }));
  }
}

module.exports = { Simulator };
