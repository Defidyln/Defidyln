/**
 * Tips Engine — Bass Music Edition
 * Context-aware tips targeting: dubstep, DnB, riddim, halftime, bass house,
 * neurofunk, future bass, UK garage, grime, and adjacent genres.
 */

const TIPS = {

  // ── Sub bass ──────────────────────────────────────────────────────────────
  sub: [
    {
      title: "Your sub must be 100% mono",
      body: "Anything below ~120 Hz on a club system becomes mono automatically due to speaker physics. If your sub is stereo, half of it disappears on a proper sound system. Use Utility to hard-mono your sub channel.",
      tags: ["sub", "mono", "fundamental"],
    },
    {
      title: "One sub frequency owner at a time",
      body: "Only one element should hold the sub (below ~80 Hz) at any given moment — either the kick or the bass, never both at the same sustained level. Use sidechain or automation to handoff.",
      tags: ["sub", "kick", "arrangement"],
    },
    {
      title: "Tune your sub to the key of the track",
      body: "A sub bass note that clashes with the key will make the low end feel wrong even if levels are fine. Use a tuner plug-in (or Ableton's built-in Tuner) to confirm your sub root note matches the track key.",
      tags: ["sub", "tuning", "fundamental"],
    },
    {
      title: "Low-cut your sub below 30 Hz",
      body: "Sub content below 30 Hz wastes headroom and can damage subwoofers — it's inaudible anyway. High-pass at 30 Hz (6–12 dB/oct) on your sub channel, and again on your master.",
      tags: ["sub", "eq", "headroom"],
    },
    {
      title: "Sub punch comes from the 50–80 Hz region",
      body: "The body and punch of a sub is in the 50–80 Hz band. If your sub sounds thin, try a slight boost around 60–70 Hz. If it's too boomy, cut around 80–100 Hz.",
      tags: ["sub", "eq", "tone"],
    },
    {
      title: "Check your sub on a sine wave reference",
      body: "Render your sub track soloed and compare its waveform shape to a clean sine wave. Excessive distortion or clipping in the sub will read as harmonic saturation — useful as a style choice, destructive when unintentional.",
      tags: ["sub", "distortion", "qa"],
    },
    {
      title: "Use a spectrum analyzer on your sub channel",
      body: "Put Spectrum or a free plug like SPAN on your sub channel to visually confirm the fundamental sits where you think it does. Your ears lie in the lows — your eyes confirm.",
      tags: ["sub", "analysis", "workflow"],
    },
  ],

  // ── Kick design & relationship ─────────────────────────────────────────────
  kick: [
    {
      title: "Kick and sub need to be in the same key",
      body: "If your kick has a tonal body (most modern bass music kicks do — around 50–120 Hz), it must be tuned to the root or fifth of your track. A clashing kick is the most common cause of muddy, undefined low end.",
      tags: ["kick", "tuning", "sub"],
    },
    {
      title: "Kick body vs. sub — choose who owns each frequency band",
      body: "A typical split: kick owns 60–80 Hz (the thump), sub owns 40–60 Hz (the weight). High-pass the sub around 80–90 Hz and let the kick fill the gap, or vice versa. There is no one-size rule — audition both approaches.",
      tags: ["kick", "sub", "eq"],
    },
    {
      title: "Transient shapers beat EQ for kick punch",
      body: "If your kick sounds flat, reach for a transient shaper (Ableton's built-in Transient Shaper, or Schaack Transient) before EQ. Attack/sustain control is more surgical than boosting highs or mids.",
      tags: ["kick", "transients", "processing"],
    },
    {
      title: "Layer a click/snap on top of your kick for cut",
      body: "The high-frequency click of a kick (5–10 kHz) gives it presence through a small speaker. Sample a woodblock, stick hit, or TR-909 rim and blend underneath — hard clip the transient layer for extra bite.",
      tags: ["kick", "layering", "design"],
    },
    {
      title: "Sidechain glue: use your kick as the trigger, not the compressor output",
      body: "Route the kick's pre-fader signal to a sidechain compressor on the bass channel. This way, adjusting the kick's volume in the mix doesn't accidentally change how hard the sidechain pumps.",
      tags: ["kick", "sidechain", "routing"],
    },
  ],

  // ── Sidechain ─────────────────────────────────────────────────────────────
  sidechain: [
    {
      title: "Sidechain compression is non-negotiable in bass music",
      body: "The kick and the bass cannot share the same low-frequency headroom simultaneously. Sidechain the bass (especially sub) to the kick so they alternate — this creates the pump that defines bass music dynamics.",
      tags: ["sidechain", "kick", "fundamental"],
    },
    {
      title: "Volume sidechain vs. compressor sidechain",
      body: "Compressor sidechain gives dynamic, musical pumping. A volume automation/envelope follower (LFOTool, Kickstart, or Ableton's Envelope Follower) gives precise, pre-set ducking. The second is more consistent in a dense mix.",
      tags: ["sidechain", "tools", "workflow"],
    },
    {
      title: "Sidechain the reverb returns, not just the bass",
      body: "Reverb tails on bass elements stack up fast in the lows. Sidechain your reverb return channels to the kick too — this cleans the low end between hits without affecting the wet signal during tails.",
      tags: ["sidechain", "reverb", "mixing"],
    },
    {
      title: "Attack time on sidechain controls the 'click' of the kick",
      body: "A slower attack (5–20ms) on your sidechain compressor lets the kick's transient through before ducking. This preserves impact. A fast attack (1ms) ducks everything including the initial hit — sounds tighter but removes punch.",
      tags: ["sidechain", "compression", "advanced"],
    },
    {
      title: "Release time = the groove",
      body: "The release on your sidechain compressor determines how fast the bass comes back after a kick. At 120 BPM, a ~250ms release gives one pump per bar. Shorter = tighter. Match it to the vibe of the track.",
      tags: ["sidechain", "groove", "timing"],
    },
  ],

  // ── Low-end mixing ─────────────────────────────────────────────────────────
  lowend: [
    {
      title: "The '3D low end' approach: sub, mid-bass, upper-bass",
      body: "Split your bass into three zones: sub (20–80 Hz), mid-bass (80–300 Hz), upper-bass (300–600 Hz). Each layer can be processed separately — add saturation to mid-bass for speaker translation, keep sub clean.",
      tags: ["low-end", "layering", "design"],
    },
    {
      title: "Harmonics make your sub translate on small speakers",
      body: "A 40 Hz sub is inaudible on laptop speakers. Add a saturator/distortion to create harmonics at 80, 120, 160 Hz — these carry the 'idea' of the sub on any system. Blend the saturated layer in parallel.",
      tags: ["low-end", "saturation", "translation"],
    },
    {
      title: "High-pass everything that isn't kick or bass",
      body: "In bass music, even pads and leads can harbor low-mid buildup. High-pass at 150–300 Hz on synths, pads, and FX. It clears headroom for the bass and adds apparent sub weight without boosting anything.",
      tags: ["low-end", "eq", "headroom"],
    },
    {
      title: "Check your low end in mono — always",
      body: "Toggle mono on your master (Utility → Mono, or a mono check track). Phase cancellation kills bass music low end. If your sub disappears in mono, you have a phase problem somewhere.",
      tags: ["low-end", "mono", "qa"],
    },
    {
      title: "Use mid/side EQ on your master for low-end control",
      body: "Apply a high-pass around 120 Hz on the Side channel of a M/S EQ on your master. This removes any accidental stereo energy below 120 Hz from the mix, tightening the entire low end without touching the Mid.",
      tags: ["low-end", "ms-processing", "master"],
    },
    {
      title: "Reference your bass against a released track at the same LUFS",
      body: "Match loudness to -14 LUFS integrated (or -6 LUFS for club masters) using Utility gain trim. Then A/B the low end against your reference. Volume-matched comparisons are the only honest A/B.",
      tags: ["low-end", "reference", "qa"],
    },
  ],

  // ── Bass sound design ──────────────────────────────────────────────────────
  design: [
    {
      title: "Layer a Reese with a sine sub for definition",
      body: "A Reese bass (detuned saws through a filter) sounds massive but lacks a defined sub. Layer it with a clean sine sub one octave down. Keep the sine mono — it gives the Reese something to sit on.",
      tags: ["design", "reese", "layering"],
    },
    {
      title: "Automate your filter cutoff to create movement",
      body: "Static basses get boring. Draw slow automation on the filter cutoff in Ableton (or use an LFO with a long cycle). Even a 1/16 bar sweep creates energy that makes the drop feel alive.",
      tags: ["design", "automation", "movement"],
    },
    {
      title: "Waveshaping adds midrange harmonics without volume",
      body: "A saturator in soft-clip or fold mode on your mid-bass adds upper harmonics (500 Hz–3 kHz) that help the bass cut through a dense mix. Drive it hard, then pull the output gain down to taste.",
      tags: ["design", "saturation", "harmonics"],
    },
    {
      title: "Multiband distortion zones: clean sub, gritty mids",
      body: "Use a multiband processor (Multiband Dynamics + Saturator in a rack) so you can distort the 200–2000 Hz range of your bass while keeping the sub below 100 Hz completely clean.",
      tags: ["design", "distortion", "multiband"],
    },
    {
      title: "Formant shifting creates vocal-like bass tones",
      body: "Vowel-sounding basses (the 'talking' quality) come from formant shifting. Ableton's Corpus, or a vocoder/talk-box effect on a saw wave, lets you shape the resonance peaks into voice-like positions.",
      tags: ["design", "formant", "advanced"],
    },
    {
      title: "Use MIDI pitch automation, not modulation wheel, for pitch dips",
      body: "The pitch drop at the end of a bass phrase sounds more musical when drawn as MIDI pitch bend rather than automated detune. It resolves in tempo and sounds intentional.",
      tags: ["design", "midi", "expressiveness"],
    },
  ],

  // ── Stereo & width ────────────────────────────────────────────────────────
  stereo: [
    {
      title: "Keep bass mono below 120 Hz — widen above",
      body: "Below 120 Hz: mono. Above 120 Hz: add width progressively. A Haas effect or stereo chorus only on the upper-bass layer gives width without the mono-compatibility risk.",
      tags: ["stereo", "mono", "width"],
    },
    {
      title: "Mid/Side: the Sub lives in Mid, FX lives in Side",
      body: "Route your sub and kick purely to the Mid (center) signal. Use the Side channel for atmosphere, wide synths, and reverb. A proper M/S split is the fastest way to clean up a messy bass mix.",
      tags: ["stereo", "ms-processing", "routing"],
    },
    {
      title: "Wide bass sounds smaller on club systems",
      body: "Paradox: a bass that sounds wide on headphones sounds thin or phasily when played through subwoofers. Club systems sum the low end. Wide sub = half the energy. Mono sub = full energy.",
      tags: ["stereo", "sub", "club"],
    },
    {
      title: "Use stereo imaging only on mid-high frequency content",
      body: "Run your bass through a stereo imager or Utility's stereo width control. Set Width to 0% for the full channel, then manually widen just the highs with a crossover or multiband imager above 300 Hz.",
      tags: ["stereo", "imaging", "technique"],
    },
  ],

  // ── Mastering & loudness ───────────────────────────────────────────────────
  loudness: [
    {
      title: "Club masters target: -6 dBFS peak, -6 to -8 LUFS short-term",
      body: "DJs need headroom for their booth EQ and limiter. A master too loud (over -9 LUFS integrated) will get turned down and sound worse. Leave headroom: aim -6 dBFS ceiling and let the club system do the last 6 dB.",
      tags: ["loudness", "mastering", "club"],
    },
    {
      title: "Clip the master only as a last resort",
      body: "Hard clipping the master adds harmonic distortion to the sub — which can sound like saturation in the mids but destroys the clean, controlled sub needed for bass music. Use a transparent limiter (FabFilter L2, Izotope Maximizer) instead.",
      tags: ["loudness", "clipping", "master"],
    },
    {
      title: "True peak limiting at -1 dBTP for streaming, -0.1 dBTP for club WAV",
      body: "Streaming services (Spotify, Apple Music) penalize true peaks above -1 dBFS. Club WAVs for DJ use can go to -0.1 dBFS. Know your delivery format before mastering.",
      tags: ["loudness", "mastering", "delivery"],
    },
    {
      title: "Glue compression before limiting",
      body: "Put a glue compressor (Ableton Glue, SSL Bus Compressor) on your master at 2:1, ~3 dB GR, fast attack. It gels the mix before the limiter hits, so the limiter does less work and causes less distortion.",
      tags: ["loudness", "compression", "master"],
    },
  ],

  // ── Arrangement & structure ───────────────────────────────────────────────
  arrangement: [
    {
      title: "The drop needs 4–8 bars of tension before it hits",
      body: "Bass music drops land harder when there's a buildup cutting frequency content progressively — filter automation, LP sweep, or a reverb wash over 4 bars before the drop strips the mix bare. Then the bass hits in silence.",
      tags: ["arrangement", "tension", "drop"],
    },
    {
      title: "Automate the sub out during the intro and outro",
      body: "Sub frequencies use enormous headroom. During intros, builds, and outros, volume-automate or filter the sub down. This gives the drop more perceived impact when the sub finally arrives.",
      tags: ["arrangement", "dynamics", "drop"],
    },
    {
      title: "Variation every 8–16 bars prevents listener fatigue",
      body: "A repeated 4-bar bass loop loses energy fast. Change something every 8–16 bars: drop an octave, shift the filter, add distortion, or alternate between two bass patches. ADHD listeners notice repetition faster.",
      tags: ["arrangement", "variation", "adhd"],
    },
    {
      title: "Risers are mix elements too — gain stage them",
      body: "Risers and impacts need to be gain-staged like any element. A riser peaking at 0 dBFS before the drop will mask the impact of the drop itself. Keep risers -3 to -6 dB below your main elements.",
      tags: ["arrangement", "gain-staging", "transitions"],
    },
    {
      title: "Silence before the drop is a weapon",
      body: "Even half a bar of complete silence (everything muted) before the drop creates massive anticipation. Club systems often have reverb tails that mask this — cut the reverb tails too by automating returns.",
      tags: ["arrangement", "drop", "tension"],
    },
  ],

  // ── ADHD-specific workflow ────────────────────────────────────────────────
  adhd: [
    {
      title: "Finish the arrangement before mixing",
      body: "ADHD hyperfocus loves mixing half-done ideas. Set a rule: arrangement is locked before any mixing starts. Mixing a moving target is exhausting and never done. Lock the structure, then mix.",
      tags: ["adhd", "workflow", "focus"],
    },
    {
      title: "Commit to bass sounds — freeze and flatten",
      body: "Sound design hyperfocus is real. Once your bass is 80% where you want it, freeze the track (right-click → Freeze → Flatten). It's committed. Move on. You can always unfreeze but the friction helps.",
      tags: ["adhd", "workflow", "commitment"],
    },
    {
      title: "Name your chains: 'Sub', 'Mid Bass', 'Top Layer' not 'Instrument 1'",
      body: "Color and name every track and device chain before you do anything else. Visual clarity is cognitive RAM. Bass music sessions get dense fast — a named session cuts decision fatigue in half.",
      tags: ["adhd", "organization", "workflow"],
    },
    {
      title: "Set one mixing goal per session",
      body: "Write it on a sticky note: 'Today I'm fixing the sidechain.' Not 'Today I'm mixing the whole track.' One goal, done properly, is worth more than five half-finished goals.",
      tags: ["adhd", "focus", "workflow"],
    },
    {
      title: "Take a 10-minute ear break every 45 minutes",
      body: "Bass music contains a lot of sub energy. Sustained listening at high SPL causes ear fatigue faster than most genres. If your sub starts sounding thin or harsh, your ears are tired — step away.",
      tags: ["adhd", "ear-health", "breaks"],
    },
    {
      title: "Use session templates to reduce startup friction",
      body: "Create an Ableton template with all your standard routing: sub channel (mono, HPF at 30 Hz), mid bass, sidechain ready, master chain, return FX. Startup friction is an ADHD barrier — remove it.",
      tags: ["adhd", "workflow", "templates"],
    },
    {
      title: "Body doubling while you produce",
      body: "ADHD focus often activates when others are present. Try a virtual co-working session (Discord, Focusmate) while you produce — even if no one is listening to your music. Accountability is a focus tool.",
      tags: ["adhd", "focus", "social"],
    },
    {
      title: "If you're stuck on a sound for more than 20 minutes, move on",
      body: "Time-box sound design decisions. Set a timer. If the bass isn't working in 20 minutes, save a version, mute the problem element, and keep building the rest of the track. Come back with fresh ears.",
      tags: ["adhd", "time-boxing", "workflow"],
    },
  ],

  // ── Monitoring & translation ──────────────────────────────────────────────
  monitoring: [
    {
      title: "Mix at low volume — especially the sub",
      body: "Sub bass frequencies are deceptive at high volumes. Mix at conversational volume (you should be able to speak comfortably without shouting over your monitors). If the sub sounds good quiet, it'll sound great loud.",
      tags: ["monitoring", "volume", "fundamental"],
    },
    {
      title: "Check on earbuds or laptop speakers",
      body: "Does the bass music translate to small speakers? The 'idea' of the bass should still be present on earbuds via harmonic content. If it completely disappears, you need more mid-bass harmonics.",
      tags: ["monitoring", "translation", "qa"],
    },
    {
      title: "Subwoofer calibration: phase-align to your mains",
      body: "A subwoofer that's out of phase with your mains causes the kick and sub to fight each other in a small room. Use a measurement mic (Room EQ Wizard is free) to confirm your system's phase alignment.",
      tags: ["monitoring", "setup", "advanced"],
    },
    {
      title: "Take a bass music reference track to every session",
      body: "Use a released track in the exact genre you're making (same BPM range, same sub weight, same vibe). Reference it at loudness-matched levels every 20–30 minutes. Your ears drift without a north star.",
      tags: ["monitoring", "reference", "workflow"],
    },
  ],

  // ── General but bass-music-relevant ───────────────────────────────────────
  general: [
    {
      title: "Save your project every 15 minutes",
      body: "Enable auto-save: Preferences → File/Folder → Create Backup. Heavy bass music sessions with lots of rack instruments are especially vulnerable to crashes. Protect your work.",
      tags: ["workflow", "beginner"],
    },
    {
      title: "Freeze CPU-heavy synths before mixing",
      body: "Serum, Vital, and complex Rack instruments can spike CPU during mixing. Freeze heavy synths (right-click → Freeze) once the sound design is done. Fewer dropouts = better mixing decisions.",
      tags: ["workflow", "performance"],
    },
    {
      title: "Commit to a key and keep everything in it",
      body: "Bass music lives and dies by harmonic tension. Choose a key (minor keys dominate the genre), lock your sub root, kick pitch, and bassline to that key. Modulate up for energy — but do it intentionally.",
      tags: ["harmony", "fundamentals"],
    },
    {
      title: "Render stems for your DJ, not just a stereo master",
      body: "Provide your DJ (or yourself) a stem pack: drums, sub, bass, synths, FX. Club PA problems can be fixed in a stem mix. A single stereo file gives no recourse.",
      tags: ["delivery", "workflow"],
    },
  ],
};

const ALL_TIPS = Object.values(TIPS).flat();

class TipsEngine {
  constructor() {
    this.tipQueue = this.shuffle([...ALL_TIPS]);
    this.tipIndex = 0;
  }

  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  getTip(category = null) {
    const categoryMap = {
      'clipping':     TIPS.loudness,
      'gain-staging': [...TIPS.lowend, ...TIPS.loudness],
      'levels':       TIPS.lowend,
      'signal':       TIPS.monitoring,
      'sub':          TIPS.sub,
      'kick':         TIPS.kick,
      'sidechain':    TIPS.sidechain,
      'low-end':      TIPS.lowend,
      'design':       TIPS.design,
      'stereo':       TIPS.stereo,
      'adhd':         TIPS.adhd,
      'focus':        TIPS.adhd,
      'monitoring':   TIPS.monitoring,
      'arrangement':  TIPS.arrangement,
    };

    const pool = categoryMap[category];
    if (pool && pool.length > 0) {
      return pool[Math.floor(Math.random() * pool.length)];
    }

    const tip = this.tipQueue[this.tipIndex % this.tipQueue.length];
    this.tipIndex++;
    return tip;
  }

  getNextTip() {
    const tip = this.tipQueue[this.tipIndex % this.tipQueue.length];
    this.tipIndex++;
    if (this.tipIndex >= this.tipQueue.length) {
      this.tipQueue = this.shuffle([...ALL_TIPS]);
      this.tipIndex = 0;
    }
    return tip;
  }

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
