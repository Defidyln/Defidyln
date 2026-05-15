/**
 * Tips Engine
 * Delivers context-aware, time-sensitive mixing & production tips.
 * Rotates through categories to keep the feed fresh without overwhelming.
 */

const TIPS = {
  clipping: [
    {
      title: "Use a Gain Utility before FX chains",
      body: "Place Ableton's Utility device at the top of every FX chain. Trim input gain there instead of fighting with the channel fader — it keeps your signal chain predictable.",
      tags: ["gain-staging", "beginner"],
    },
    {
      title: "Pre-fader vs. post-fader clipping",
      body: "If a plug-in inside a chain is clipping before the fader, lowering the channel fader won't fix it. Solo the track and check the chain's meter inside the device rack.",
      tags: ["clipping", "advanced"],
    },
    {
      title: "Clip-start vs. clip-end gain",
      body: "Ableton clips have their own Clip Gain knob (the small grey triangle on the waveform). Use it to tame hot samples before they even hit your chain.",
      tags: ["clipping", "workflow"],
    },
  ],
  gainStaging: [
    {
      title: "Target -18 dBFS RMS on every track",
      body: "-18 dBFS RMS is the sweet spot: enough headroom for dynamics, and most analog-modeled plug-ins were calibrated around this level for natural saturation behavior.",
      tags: ["gain-staging", "beginner"],
    },
    {
      title: "Meter in RMS, not just peak",
      body: "Peak meters lie — a track can look fine but still sound too loud or too quiet. Switch your meter view to RMS (hold Shift while clicking the meter in Ableton) for a more musical read.",
      tags: ["gain-staging", "workflow"],
    },
    {
      title: "Set faders early, not late",
      body: "Rough in your relative fader balance before adding any EQ or compression. This prevents gain-staging disasters downstream in your chain.",
      tags: ["gain-staging", "workflow"],
    },
  ],
  arrangement: [
    {
      title: "Leave space with automation",
      body: "Instead of mixing every element to coexist at all times, automate volume or sends so elements duck when another instrument needs presence. This is called 'mix automation' and is a professional staple.",
      tags: ["arrangement", "intermediate"],
    },
    {
      title: "Check your low end in mono",
      body: "Toggle Utility's Mono button on your master (or a dedicated mono check track) to catch phase-cancellation issues in bass frequencies before sending for mastering.",
      tags: ["mixing", "intermediate"],
    },
    {
      title: "Use reference tracks actively",
      body: "Drag a reference track into your session and A/B it at the same loudness as your mix. Match loudness with a Utility gain trim, then compare — let your ears adjust honestly.",
      tags: ["mixing", "beginner"],
    },
  ],
  adhd: [
    {
      title: "The 2-minute rule for mix decisions",
      body: "If you can't decide whether to keep an element in under 2 minutes, mute it and move on. You can always come back — don't let indecision block your flow.",
      tags: ["adhd", "workflow"],
    },
    {
      title: "Commit to sounds — bounce stems",
      body: "GAS (Gear Acquisition Syndrome) and endless tweaking are ADHD traps. Once a sound is 80% there, freeze and flatten it. This forces commitment and frees mental RAM.",
      tags: ["adhd", "workflow"],
    },
    {
      title: "Name and color your tracks before mixing",
      body: "Visual organization massively reduces cognitive load. Spend 5 minutes naming and color-coding tracks at the start of every session — your future self will thank you.",
      tags: ["adhd", "organization"],
    },
    {
      title: "Set a session goal before you open Ableton",
      body: "ADHD makes it easy to hyperfocus on the wrong thing. Write one sentence defining today's goal (e.g. 'finish the drop arrangement') before opening your project.",
      tags: ["adhd", "focus"],
    },
    {
      title: "Use the 'bus bouncing' technique",
      body: "Group and bus-bounce elements you're happy with. Fewer moving pieces = fewer distractions. Less visual clutter in the session also reduces context-switching.",
      tags: ["adhd", "workflow"],
    },
    {
      title: "Take a break every 45 minutes",
      body: "Ear fatigue is a real mixing problem — and ADHD makes it worse because hyperfocus can lock you in for hours. Step away, rest your ears, come back with fresh perspective.",
      tags: ["adhd", "health"],
    },
  ],
  eq: [
    {
      title: "High-pass everything except your sub",
      body: "Low rumble accumulates fast. Apply a high-pass filter at 20–80 Hz on every track except kick and bass. It cleans up mud without affecting perceived tone.",
      tags: ["eq", "beginner"],
    },
    {
      title: "Cut before you boost",
      body: "Boosting adds gain and can clip. Cutting problem frequencies first solves issues more transparently. Boost only when you're adding character intentionally.",
      tags: ["eq", "beginner"],
    },
    {
      title: "Use EQ in context, not in solo",
      body: "EQ choices made in solo often sound wrong in the full mix. Always A/B your EQ decisions with the full mix playing around the track.",
      tags: ["eq", "intermediate"],
    },
  ],
  compression: [
    {
      title: "Attack time controls transients",
      body: "A fast attack (1–5ms) squashes transients and reduces punch. A slower attack (20–50ms) lets the transient through for impact. Use this intentionally.",
      tags: ["compression", "intermediate"],
    },
    {
      title: "Use parallel compression for drums",
      body: "Smash a drum bus copy with heavy compression (high ratio, fast attack/release), then blend it under the dry signal. You get punch + density without killing dynamics.",
      tags: ["compression", "intermediate"],
    },
    {
      title: "Make-up gain isn't free",
      body: "After adding gain reduction, use your compressor's output/make-up gain to match the perceived loudness, then A/B bypass. If it sounds better only because it's louder, the compressor isn't doing what you think.",
      tags: ["compression", "intermediate"],
    },
  ],
  general: [
    {
      title: "Save your project every 15 minutes",
      body: "Enable Ableton's auto-save (Preferences > File/Folder > Create Backup). Set it to every 15 minutes. DAW crashes are rare but catastrophic — protect your work.",
      tags: ["workflow", "beginner"],
    },
    {
      title: "Freeze heavy CPU tracks",
      body: "If your session is lagging, freeze (right-click track > Freeze) CPU-heavy tracks. Ableton renders them to audio temporarily, freeing headroom for other processing.",
      tags: ["workflow", "performance"],
    },
    {
      title: "Use headphone crossfeed when mixing on cans",
      body: "Headphone mixes can sound great but translate poorly to speakers. Use a crossfeed plug-in (like Isone or TB Isone) to simulate speaker stereo spread while on headphones.",
      tags: ["mixing", "intermediate"],
    },
  ],
};

const ALL_TIPS = Object.values(TIPS).flat();

class TipsEngine {
  constructor() {
    this.tipQueue = this.shuffle([...ALL_TIPS]);
    this.tipIndex = 0;
    this.lastTipCategory = null;
    this.sessionAlertCounts = {};
  }

  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /**
   * Get a tip relevant to recent alerts, or cycle through the general queue.
   * @param {string|null} category - 'clipping', 'gain-staging', 'levels', etc.
   */
  getTip(category = null) {
    let candidates = [];

    if (category === 'clipping') {
      candidates = TIPS.clipping;
    } else if (category === 'gain-staging') {
      candidates = TIPS.gainStaging;
    } else if (category === 'eq') {
      candidates = TIPS.eq;
    } else if (category === 'compression') {
      candidates = TIPS.compression;
    } else if (category === 'adhd' || category === 'focus') {
      candidates = TIPS.adhd;
    }

    if (candidates.length > 0) {
      return candidates[Math.floor(Math.random() * candidates.length)];
    }

    // Cycle through the shuffled full queue
    const tip = this.tipQueue[this.tipIndex % this.tipQueue.length];
    this.tipIndex++;
    return tip;
  }

  /**
   * Get a fresh tip on demand (always advances the queue).
   */
  getNextTip() {
    const tip = this.tipQueue[this.tipIndex % this.tipQueue.length];
    this.tipIndex++;
    if (this.tipIndex >= this.tipQueue.length) {
      this.tipQueue = this.shuffle([...ALL_TIPS]);
      this.tipIndex = 0;
    }
    return tip;
  }

  /**
   * Returns an ADHD-specific focus tip.
   */
  getFocusTip() {
    const pool = TIPS.adhd;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  getAllCategories() {
    return Object.keys(TIPS);
  }

  getTipCount() {
    return ALL_TIPS.length;
  }
}

module.exports = { TipsEngine, TIPS };
