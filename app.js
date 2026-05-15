/**
 * Xeltrex Studio OS — Bass Edition
 * Frontend application logic
 */

'use strict';

// ─── Step Sequence Library ────────────────────────────────────────────────────

const SEQUENCES = {

  fix_muddy: {
    title: "Clearing the mud",
    icon: "🌊",
    steps: [
      {
        action: "High-pass everything except kick & sub",
        detail: "Go through every channel that isn't your kick or bass. Add EQ Eight. Apply a high-pass filter — start at 150 Hz on synths, 300 Hz on pads and FX. The low end belongs only to your bass elements.",
        ableton: "EQ Eight → Left-most band → HP mode → 12–24 dB/oct\nSynths: 150 Hz · Pads: 250 Hz · FX: 300 Hz",
        why: "Muddy mixes are almost always caused by too many elements sharing the 100–400 Hz range. Clearing this space makes the bass definition appear instantly.",
      },
      {
        action: "Find the mud frequency on your bass",
        detail: "Add EQ Eight to your main bass channel. Enable a peak band — boost +12 dB with a narrow Q (around 3–5). Slowly sweep it from 150 Hz to 500 Hz while listening. You'll hear the mud region get louder. That's where it is.",
        ableton: "EQ Eight → Band 3 → Bell → +12 dB → Q: 3.5\nSweep 150–500 Hz slowly while mix plays",
        why: "You can't cut what you can't hear. Boosting makes the problem frequency obvious so you can pinpoint it exactly.",
      },
      {
        action: "Cut the mud frequency — gently",
        detail: "Once you've found it, flip the band to a cut: -4 to -8 dB, widen the Q to about 1.5. Toggle the band on/off (Alt+click) to A/B it. Cut only as much as makes it cleaner — over-cutting removes warmth.",
        ableton: "Flip to -6 dB → Q: 1.5\nAlt+click the band to toggle on/off for A/B",
        why: "Subtractive EQ is more transparent than boosting. The surrounding frequencies fill the gap naturally.",
      },
      {
        action: "High-pass the reverb return channels",
        detail: "Solo your reverb return channel. If there's low-frequency content in the reverb tail, it's multiplying every time a note triggers. Add EQ Eight to the reverb return with a high-pass at 200 Hz.",
        ableton: "Return A (Reverb) → EQ Eight → HP at 200 Hz → 12 dB/oct",
        why: "Reverb tails in the lows compound fast. Every note leaves a muddy ghost that stacks until the mix sounds like soup.",
      },
    ],
  },

  fix_bassNotHitting: {
    title: "Making the bass hit",
    icon: "💥",
    steps: [
      {
        action: "Confirm the sub is 100% mono",
        detail: "Select your sub bass channel. Add Utility. Set Width to 0%. If the sub gets noticeably quieter, it was accidentally stereo — phase issues were eating half your energy. The sub must be identical in both channels.",
        ableton: "Sub channel → Utility → Width: 0%\nListen for volume change — if it dips, fix the phase",
        why: "Stereo bass = half power on club systems that sum the lows to mono. Mono sub = full energy to both speakers.",
      },
      {
        action: "Gain stage — target -18 dBFS RMS average",
        detail: "Watch the sub channel meter while the loudest section of your bassline plays. The average (not the peak spikes) should sit around -18 dBFS. Adjust with Clip Gain on your samples or the instrument's Output knob — not the fader.",
        ableton: "Sub channel meter → watch average level\nAdjust: Clip Gain knob on clip, or Instrument → Output",
        why: "-18 dBFS RMS is the universal headroom target. It leaves 18 dB for peaks before digital clipping.",
      },
      {
        action: "Set up sidechain compression from the kick",
        detail: "Add Compressor to your sub/bass channel. Enable Sidechain. Set the audio source to your kick channel. Dial in: Ratio 4:1, Attack 1ms, Release 150–300ms. Raise the threshold until you see 6–10 dB of GR on every kick hit.",
        ableton: "Bass → Compressor → Sidechain: ON → Audio From: Kick\nRatio: 4:1 · Attack: 1ms · Release: 200ms · GR: 6–10 dB",
        why: "Kick and sub fighting for the same frequency space cancel each other. Sidechain gives each its own moment — the kick punches through, the sub fills in between.",
      },
      {
        action: "Add harmonic saturation for small speaker translation",
        detail: "Add Saturator after the Compressor on the bass channel. Mode: Soft Clip. Drive until you see harmonics appear in Spectrum around 80–200 Hz. Back off if it sounds harsh. This step is what makes the bass audible on phone speakers.",
        ableton: "Bass → Saturator → Mode: Soft Clip → Drive: 15–25%\nOutput: reduce to compensate volume",
        why: "A 40 Hz sub is completely inaudible on laptop speakers. Harmonics carry the idea of the bass to any system.",
      },
      {
        action: "Check kick and sub are in the same key",
        detail: "Solo your kick. If it has a tonal body (most modern bass music kicks do), use Ableton's Tuner to see the note. Your sub root should match — either unison, an octave apart, or a perfect fifth. Mismatched pitches cause the lows to fight.",
        ableton: "Kick channel → Tuner (MIDI Effects or Audio Effects)\nCompare note to your sub root note",
        why: "Harmonic clash in the low end is the #1 reason a mix sounds wrong even when levels look correct.",
      },
    ],
  },

  fix_boringDrop: {
    title: "Making the drop land",
    icon: "⚡",
    steps: [
      {
        action: "Create 1–2 bars of silence before the drop",
        detail: "In your arrangement, mute or volume-automate everything to complete silence for one full bar before the drop hits. Then the drop hits into total darkness. This contrast is the most powerful tool in bass music — don't skip it.",
        ableton: "Automation → all channels → Volume: 0 or Mute\nOr: leave all clips empty for 1 bar before drop",
        why: "The drop doesn't hit hard because of what's in it. It hits hard because of the silence that comes before it.",
      },
      {
        action: "Place a riser 4 bars before the drop",
        detail: "Drop a riser sample starting exactly 4 bars before the drop, ending on beat 1 of the drop. Automate its volume fading in from -inf to 0 dB over those 4 bars. It should peak and cut out the moment the drop hits.",
        ableton: "Audio clip (riser sample) → start 4 bars before drop\nVolume automation: fade in → cut to silence on drop beat 1",
        why: "Risers prime the nervous system. The brain anticipates the drop and releases dopamine when it hits — that's the 'moment'.",
      },
      {
        action: "Automate a low-pass filter sweep into the drop",
        detail: "On your master or a group bus, add Auto Filter. Normal playback: cutoff fully open (20 kHz). Starting 2 bars before the drop, automate the cutoff sweeping down to ~400 Hz. On the exact drop beat: snap it back to 20 kHz instantly.",
        ableton: "Group or Master → Auto Filter → Cutoff: 20k → automate\n2 bars before drop: sweep to 400 Hz → snap to 20k on drop",
        why: "Removing frequency before a drop makes the drop's full bandwidth feel like a sonic explosion. The contrast is physical.",
      },
      {
        action: "Detune the pre-drop bass note for tension",
        detail: "In the 1–2 bars before the drop, draw MIDI pitch bend automation on your bass track — push it +50 to +200 cents upward, resolving back to 0 cents exactly on the drop beat. This creates harmonic tension that resolves with the drop.",
        ableton: "Bass MIDI track → Automation lane → Pitch Bend\nDraw: +100 cents (rising) → 0 cents on drop beat 1",
        why: "Pitch tension + resolution is the emotional equivalent of a joke's punchline. The setup makes the payoff hit harder.",
      },
      {
        action: "Open stereo width fully on the drop",
        detail: "Before the drop, automate Utility's Width on a master or group to 50–60%. On the drop beat, snap it to 100%. The spatial expansion adds a physical dimension to the impact — the listener feels the mix get bigger.",
        ableton: "Utility on Group/Master → Width automation\nPre-drop: 60% → drop beat: 100%",
        why: "Stereo contrast adds a spatial dimension to the impact. Three axes of contrast: volume, frequency, and space.",
      },
    ],
  },

  fix_tooQuiet: {
    title: "Getting the levels right",
    icon: "📊",
    steps: [
      {
        action: "Check the master limiter ceiling",
        detail: "Is there a Limiter on your master? Its ceiling should be -0.1 dBFS. If it's set lower (like -3 or -6), you're leaving loudness on the table before the limiter even starts working. Fix this first.",
        ableton: "Master chain → Limiter → Ceiling: -0.1 dB\nGR meter should show < 3 dB average, not 10+ dB",
        why: "A ceiling below -0.1 is the most common reason tracks sound unnecessarily quiet.",
      },
      {
        action: "Gain stage every track to -18 RMS",
        detail: "Solo each major track — kick, sub, mid-bass, synths, drums. Watch the meter. Adjust Clip Gain or instrument Output until average RMS hits around -18 dBFS. Then un-solo and balance with faders. This makes the fader balance meaningful.",
        ableton: "Each track → solo → watch RMS meter\nAdjust Clip Gain (not fader) → target -18 dBFS avg",
        why: "If every track starts at the same relative level, your fader balance is about the mix — not compensating for random starting volumes.",
      },
      {
        action: "Add Glue Compressor on the master",
        detail: "Add Glue Compressor on the master chain before the Limiter. Threshold: -20 dB, Ratio: 2:1, Attack: 10ms, Release: Auto. Target 2–4 dB of gain reduction during the loudest section. This glues the mix and adds perceived loudness without clipping.",
        ableton: "Master → Glue Compressor → Threshold: -20 → Ratio: 2:1\nAttack: 10ms → Release: Auto → GR: 2–4 dB",
        why: "Glue compression reduces the peak-to-RMS ratio — the mix feels louder at the same peak level.",
      },
      {
        action: "Push your limiter with make-up gain",
        detail: "Add a Utility before the Limiter. Increase its Gain by +3 to +6 dB. The Limiter will now catch more peaks and the output stays at -0.1 dBFS — but the average loudness increases significantly.",
        ableton: "Utility (before Limiter) → Gain: +3 to +6 dB\nMonitor Limiter GR meter — aim for 3–6 dB average",
        why: "The Limiter is a ceiling, not a wall. Drive into it intentionally — that's what it's there for.",
      },
    ],
  },

  fix_harsh: {
    title: "Taming the harshness",
    icon: "🔇",
    steps: [
      {
        action: "Identify the harsh element",
        detail: "Solo each channel one at a time while the full mix plays back (or at least with drums). Focus on 2–8 kHz — that's where harshness lives. When you find the offender, it'll be instantly obvious. Keep it soloed.",
        ableton: "Solo each channel → listen at 2–8 kHz\nFocus on: mid-bass distortion, synths, distorted leads",
        why: "Harshness is almost always one element. Find it before treating anything.",
      },
      {
        action: "Sweep and locate the exact frequency",
        detail: "On the harsh track: add EQ Eight, set a narrow peak band (+12 dB, Q: 5). Sweep slowly from 2 kHz to 10 kHz while listening. The harsh region will become painful at the exact frequency — that's your target.",
        ableton: "EQ Eight → Bell band → +12 dB → Q: 5\nSweep 2–10 kHz slowly",
        why: "Boosting exaggerates the problem so you can pinpoint it exactly. You can't fix what you can't locate.",
      },
      {
        action: "Cut that frequency — don't over-do it",
        detail: "Flip the band to a cut: -4 to -8 dB, widen the Q to 2–3. Toggle the band on/off (Alt+click in EQ Eight) to A/B. If it removes the harshness without killing the character, you've got it.",
        ableton: "Flip to -6 dB → Q: 2\nAlt+click band to toggle on/off",
        why: "Surgical cuts remove the problem without affecting the surrounding sound.",
      },
      {
        action: "Reduce distortion drive if it's the mid-bass",
        detail: "If the harsh element is a distorted bass layer, try reducing the Saturator/Distortion drive by 30–50% and A/B it. Excess drive creates too many high harmonics. You can always layer separate distorted and clean signals for more control.",
        ableton: "Bass chain → Saturator → reduce Drive by 30–50%\nA/B by toggling the Saturator device",
        why: "Too much drive = too many harsh upper harmonics. Less drive, more character.",
      },
      {
        action: "Try a dynamic EQ if harshness is transient",
        detail: "If the harshness only appears on loud transients (not consistently), a static cut will either under-correct or ruin the sound. Use a dynamic EQ — set it to reduce only when signal exceeds -20 dBFS. Preserves the sound at normal levels.",
        ableton: "TDR Nova (free) or M4L Dynamic EQ\nTarget band: threshold -20 dB → reduce by 4–6 dB",
        why: "Transient harshness needs dynamic treatment. Static cuts are blunt; dynamic EQ is surgical.",
      },
    ],
  },

  fix_weakDrums: {
    title: "Strengthening the drums",
    icon: "🥁",
    steps: [
      {
        action: "Add Transient Shaper to the kick",
        detail: "Put Ableton's Transient Shaper on your kick channel. Increase Attack +5 to +15 dB to bring out the snap. Reduce Sustain -3 to -5 dB to tighten the tail. Set Lookahead to 0ms so it doesn't alter timing.",
        ableton: "Kick → Transient Shaper → Attack: +10 → Sustain: -3\nLookahead: 0ms · Output: compensate",
        why: "Transient shaping adds snap without adding volume. It's punch, not loudness.",
      },
      {
        action: "Layer a high-frequency click on the kick",
        detail: "Create a second audio track. Find a short punchy click — a woodblock hit, rimshot, or TR-909 rim sample. Place it under the kick at -12 dB relative to the main kick. Group both. This click at 5–8 kHz is what makes kick audible on earbuds.",
        ableton: "New audio track → short click sample → -12 dB\nGroup with main kick",
        why: "The click at 5–8 kHz carries through small speakers. Without it, your kick disappears on phones.",
      },
      {
        action: "Sidechain the bass to the kick",
        detail: "Compressor on bass channel → Sidechain → kick signal. Ratio 4:1, Attack 1ms, Release 150ms, Threshold until you see 6 dB of gain reduction on each kick hit. This makes space for the kick to punch through the bass layer.",
        ableton: "Bass → Compressor → Sidechain: kick\n4:1 · Attack: 1ms · Release: 150ms · GR: 6 dB",
        why: "Kick and bass competing in the same frequencies cancel each other. Sidechain ensures they trade — not fight.",
      },
      {
        action: "Add parallel compression to the drum bus",
        detail: "Create a Return track. Add Compressor with heavy settings — Ratio: 8:1, Attack: 1ms, Release: 50ms, Threshold: until 12–15 dB GR. Send kick and snare to this return at -12 to -18 dB. Blend until you hear density without losing transients.",
        ableton: "Return track → Compressor: 8:1 · Attack: 1ms · Release: 50ms\nDrum sends to return: -12 to -18 dB · blend to taste",
        why: "Parallel compression adds body and density without killing the transient peak. You get both punch AND weight.",
      },
    ],
  },

  goal_biggerBass: {
    title: "Build a bigger bass",
    icon: "🔊",
    steps: [
      {
        action: "Layer a pure sine sub underneath",
        detail: "Create a new MIDI track with Operator or any synth set to a pure sine wave. Tune it to your bass root note — one octave lower. Add Utility: Width 0% (full mono). Blend it low under your existing bass until you feel more weight.",
        ableton: "Operator → Osc A: Sine → Oct: -1\nUtility → Width: 0% (mono)",
        why: "A clean sine is the foundation everything sits on. It doesn't need to be loud — it needs to fill the space below your existing bass.",
      },
      {
        action: "Add saturation for harmonic content",
        detail: "Add Saturator to your mid-bass layer. Mode: Soft Clip. Drive: 15–30%. This creates harmonics in the 100–500 Hz range — the frequencies that carry the 'feeling' of bass on any speaker system.",
        ableton: "Mid-bass → Saturator → Soft Clip → Drive: 20%\nOutput: -3 dB to compensate",
        why: "Harmonics translate the sub to small speakers. Without them, the bass is invisible on phones and earbuds.",
      },
      {
        action: "Sidechain the sub to the kick",
        detail: "Compressor on sub channel → Sidechain → kick. 4:1, 1ms attack, 200ms release, threshold until 6–10 dB GR on kick hits. The sub ducks on the kick and fills back in — giving both elements their own moment.",
        ableton: "Sub channel → Compressor → Sidechain: kick\n4:1 · 1ms · 200ms · GR: 6–10 dB",
        why: "Sub and kick cannot share the low end simultaneously. Sidechain alternates who owns the space.",
      },
      {
        action: "Widen the upper bass above 200 Hz only",
        detail: "Your sub stays mono. Use an EQ split or multiband approach: route only the content above 200 Hz through stereo widening — Utility at Width 120%, or a Haas effect plugin. Wide mids + mono sub = massive on both headphones and club systems.",
        ableton: "Multiband approach: below 200 Hz → mono (Utility 0%)\nAbove 200 Hz → Utility Width: 110–130%",
        why: "Wide bass sounds big on headphones but loses half its energy on club systems that sum lows to mono.",
      },
    ],
  },

  recipe_emotionalDubstep: {
    title: "Emotional Dubstep Bass Chain",
    icon: "💜",
    steps: [
      {
        action: "Start with two detuned saw oscillators",
        detail: "Init a synth (Serum, Vital, or Wavetable). Two oscillators — both sawtooth. Detune one +7 cents, the other -7 cents. This gives the Reese spread that emotional dubstep is built on — the beating frequency between them creates movement without modulation.",
        ableton: "Wavetable → Osc 1+2: Saw → Osc 2 detune: +7 cents\nLevel both at 0 dB, no other modulation yet",
        why: "The interference pattern between two slightly detuned oscillators is the heartbeat of Reese-style bass.",
      },
      {
        action: "Shape with a low-pass filter envelope",
        detail: "Set your filter to low-pass at 300 Hz, resonance 30%. Apply a filter envelope: opens to 1.5–2 kHz on note attack, decaying back down in 400–600ms. This gives the 'rising vocal quality' to each note's attack.",
        ableton: "Filter: LP → Cutoff: 300 Hz → Res: 30%\nEnv amount: +60% · A: 0ms · D: 500ms · S: 0 · R: 0",
        why: "The filter envelope mimics vocal formants — the sound 'speaks' on each note. That's the emotional quality.",
      },
      {
        action: "Add reverb with pre-delay on a return",
        detail: "Create a Return track. Add Reverb: Pre-delay 20ms, Decay 1.5s, Size 80%. High-pass the reverb return at 200 Hz. Send the bass to this return at -20 dB — just enough to bloom without muddying the low end.",
        ableton: "Return → Reverb: Pre-delay 20ms · Decay 1.5s\nReturn EQ Eight: HP 200 Hz · Send: -20 dB",
        why: "Pre-delay separates the dry attack from the reverb bloom — you hear the note first, then the space expands around it.",
      },
      {
        action: "Add subtle bitcrushing for grit",
        detail: "Add Redux on the bass channel after the reverb send. Bit Depth: 14 bits (just below clean). Downsample: off. Dry/Wet: 30–50%. This adds subtle analog-style grit and noise texture without obvious 8-bit sound.",
        ableton: "Bass → Redux → Bit: 14 → Downsample: off → Dry/Wet: 40%",
        why: "Bitcrushing in small amounts adds the imperfection that makes digital sounds feel organic.",
      },
      {
        action: "Automate the filter cutoff over 8 bars",
        detail: "Draw automation for the filter cutoff on your 8-bar loop. Open: 300 Hz at bar 1. Rise to 1.5 kHz by bar 4. Pull back to 500 Hz for bars 5–8. This creates an arc — the phrase has tension and resolution built in.",
        ableton: "Filter Cutoff → Automation lane\n300 Hz (bar 1) → 1500 Hz (bar 4) → 500 Hz (bar 8)",
        why: "A static bass sounds flat over 8 bars. Cutoff automation gives the phrase a story — tension builds, then releases.",
      },
    ],
  },

  recipe_riddimMidBass: {
    title: "Riddim Mid-Bass Setup",
    icon: "⚙️",
    steps: [
      {
        action: "Start with a square wave or hard sync",
        detail: "Init a synth. Use a square wave oscillator — the hard edges give riddim its aggressive character. If your synth has hard sync, try it with a second oscillator. High-pass the sound at 80 Hz: the sub layer will be separate and clean.",
        ableton: "Operator → Osc A: Square → HP at 80 Hz (EQ Eight)\nOr: Wavetable → Square + Hard Sync on Osc 2",
        why: "Square waves are rich in odd harmonics — exactly the aggressive, mechanical texture riddim is built on.",
      },
      {
        action: "Slam it through a hard clipper",
        detail: "Add Saturator after the oscillator. Mode: Hard Clip. Drive until the waveform is heavily saturated — you'll hear it getting crunchy. Trim the output level down. This is the core riddim character: clipped, aggressive, mid-focused.",
        ableton: "Saturator → Mode: Hard Clip → Drive: 50–80%\nOutput: -6 to -10 dB to compensate",
        why: "Hard clipping creates a dense harmonic spectrum in the mids — the sound that cuts through a sound system at high volume.",
      },
      {
        action: "Layer a clean mono sine sub underneath",
        detail: "New MIDI track with Operator: pure sine, same MIDI notes as your mid-bass, one octave lower. Utility: Width 0%. Set the level so it's supporting the mid-bass — felt more than heard. Sidechain this sub to the kick.",
        ableton: "Operator → Sine → Oct: -1 → Utility: Width 0%\nSidechain to kick: 4:1 · 1ms · 200ms",
        why: "Riddim mid-bass has the character, the sine sub provides the weight. They work together — one in the mids, one in the subs.",
      },
      {
        action: "Gate or chop the mid-bass rhythm",
        detail: "The rhythmic gate is what makes riddim's pattern unique. Use a Gate in Ableton with sidechain from a rhythmic MIDI signal, or automate the volume manually. The bass should chop in a syncopated pattern — the fewer the notes, the heavier the space between them.",
        ableton: "Gate on mid-bass → Sidechain: rhythmic trigger track\nOr: MIDI clip → draw in tight, syncopated note pattern",
        why: "In riddim, the space between notes is as important as the notes themselves. Silence creates tension.",
      },
    ],
  },

  recipe_neuroChain: {
    title: "Neuro DnB Chain",
    icon: "🔬",
    steps: [
      {
        action: "Layer a Reese with a formant-shifted layer",
        detail: "Start with a detuned Reese (two saws, ±7 cents). Then create a second layer: route it through Ableton's Corpus or a vocoder set to vowel sounds. The formant layer adds the 'talking' or 'screaming' quality that defines neurofunk.",
        ableton: "Layer 1: Reese (detuned saws)\nLayer 2: same signal → Corpus (mode: Tube/Pipe) → blend at -12 dB",
        why: "Neurofunk bass is characterized by vocal, biological qualities — formant shifting mimics the resonances of a human throat.",
      },
      {
        action: "Apply multiband distortion",
        detail: "Use a multiband processor on the combined bass. Below 100 Hz: no distortion (keep sub clean). 100–2000 Hz: heavy waveshaping or fold distortion. Above 2 kHz: subtle distortion for harmonic air. This preserves sub integrity while adding aggressive mid texture.",
        ableton: "Multiband Dynamics + Saturator in a rack\nSub: clean · Mids: Fold distortion · Highs: subtle",
        why: "Multiband distortion lets you be aggressive in the mids without destroying the sub or adding harsh highs.",
      },
      {
        action: "Add a resonant bandpass sweep",
        detail: "Add Auto Filter after the distortion. Mode: Bandpass. Resonance: 60–80% (high, for that nasal quality). Automate or LFO the cutoff sweeping through 300 Hz to 1.5 kHz. This creates the 'wah' movement that makes neuro basses feel alive.",
        ableton: "Auto Filter → Bandpass → Res: 70%\nLFO → Sine → Rate: 1/2 or 1/4 bar → Sweep: 300–1500 Hz",
        why: "The resonant bandpass sweep is the signature 'talking' motion in neurofunk — it never sounds static.",
      },
      {
        action: "Widen the mids with Haas effect",
        detail: "Add a stereo delay on the bass channel: left channel delay 0ms, right channel delay 12–25ms. Keep the delayed signal at -6 to -12 dB. This creates width only in the mid-high frequencies. High-pass the stereo effect at 200 Hz — the sub remains mono.",
        ableton: "Simple Delay → Left: 0ms · Right: 18ms\nDelay wet level: -8 dB · High-pass Delay return at 200 Hz",
        why: "The Haas effect creates stereo width that reads as wide on headphones without phase issues in the lows.",
      },
      {
        action: "Compress the entire chain with a fast release",
        detail: "Add a Compressor at the end of the chain. Ratio: 4:1, Attack: 3ms, Release: 40ms. Threshold: 4–6 dB GR average. The fast release makes the bass 'breathe' rhythmically — each note pumps slightly, adding movement.",
        ableton: "Compressor → 4:1 · Attack: 3ms · Release: 40ms\nThreshold: 4–6 dB GR average",
        why: "A compressor with a fast release adds rhythmic breathing to the bass — it becomes a percussive element, not just a sustaining tone.",
      },
    ],
  },

  recipe_bassHousePump: {
    title: "Bass House Pump",
    icon: "🏠",
    steps: [
      {
        action: "Set up volume sidechain with LFOTool or Kickstart",
        detail: "Bass House's signature pump is a volume sidechain — not a compressor sidechain. Use LFOTool (Xfer, free tier), Kickstart, or Ableton's Envelope Follower M4L device. Set it to trigger on kick hits with a fast decay that rises back in 200–300ms.",
        ableton: "LFOTool → Trigger: MIDI · Depth: -12 dB · Release: 200ms\nOr: Ableton Envelope Follower M4L → from kick",
        why: "Volume-based sidechain gives a more consistent, predictable pump than compressor sidechain — especially on complex basslines.",
      },
      {
        action: "Layer a distorted 808 with a sine sub",
        detail: "Create an 808 layer using a pitched sine with a long pitch envelope (starts 1–2 octaves up, falls to root over 300ms). Under it, layer a pure sine sub with Utility → Width 0%. The 808 handles the pitch movement; the sub handles the weight.",
        ableton: "Operator → Sine with pitch envelope: Oct +1 → 0 in 300ms\n+ Sub sine: mono, -6 dB under 808",
        why: "The 808's pitch drop creates momentum; the static sub creates weight. Together they define the bass house low end.",
      },
      {
        action: "Process the mid-bass with a gritty filter",
        detail: "For the mid-bass layer (above 100 Hz), use a low-pass filter with moderate resonance (40%) and add a Saturator in Soft Clip mode at about 20% drive. Automate the filter cutoff slightly — open on the first beat, close slightly by the end of the bar.",
        ableton: "Mid-bass → Auto Filter: LP · Res: 40%\n→ Saturator: Soft Clip · Drive: 20%\nFilter cutoff: automate 800 Hz → 500 Hz per bar",
        why: "Static bass in bass house sounds dead. The subtle filter movement gives it groove without being distracting.",
      },
      {
        action: "Glue compress the full bass bus",
        detail: "Group all bass layers into a Bass Bus. Add Glue Compressor: Ratio 2:1, Attack 10ms, Release Auto, Threshold for 2–4 dB GR. This makes the layers feel like one coherent sound rather than separate elements.",
        ableton: "Group → Bass Bus → Glue Compressor\n2:1 · Attack: 10ms · Release: Auto · GR: 2–4 dB",
        why: "Layered bass sounds need glue. Without it, the layers feel like they're competing rather than working together.",
      },
    ],
  },

  recipe_halfTimeSub: {
    title: "Halftime Sub Design",
    icon: "🐘",
    steps: [
      {
        action: "Build a pure sine sub — no extras yet",
        detail: "New MIDI track with Operator: one oscillator, Algorithm 1, Osc A = Sine, all other oscillators off. Set Attack: 5ms, Decay: 500ms, Sustain: 80%, Release: 300ms. Tune it to your track key. Add Utility: Width 0%. This is the foundation.",
        ableton: "Operator → Osc A: Sine only → ADSR: 5ms/500ms/80%/300ms\nUtility → Width: 0%",
        why: "Halftime sub is about weight and sustain. Start completely clean — adding complexity is easy; taking it away later is harder.",
      },
      {
        action: "Add parallel saturation for translation",
        detail: "Add a Saturator on the channel. Mode: Soft Clip, Drive: 30%. Set Dry/Wet: 40%. Don't go 100% wet — you want the clean sub underneath and the harmonics blended on top. This makes the bass readable on all systems.",
        ableton: "Saturator → Soft Clip → Drive: 30% → Dry/Wet: 40%",
        why: "A 40 Hz sine is inaudible on non-subwoofer speakers. Harmonics at 80, 120, 160 Hz carry the bass's presence everywhere.",
      },
      {
        action: "Long-release sidechain from the kick",
        detail: "In halftime, the kick hits every 2–4 bars — not every beat. Your sidechain needs a longer release: 400–600ms. Compressor on sub → Sidechain from kick → Ratio 4:1, Attack 1ms, Release 500ms. The sub ducks on the kick and slowly, gracefully returns.",
        ableton: "Sub → Compressor → Sidechain: kick\n4:1 · Attack: 1ms · Release: 500ms · GR: 8 dB",
        why: "Halftime's slower tempo means sidechain transients are wider. A 150ms release would snap back too fast and sound out of character.",
      },
      {
        action: "Automate sub pitch for movement",
        detail: "Halftime basses work best with slow pitch modulation. Draw MIDI pitch automation or use an LFO at a very slow rate (1–4 bars). Try bending the pitch up or down by a perfect fourth (5 semitones) over 2 bars, resolving back to the root. Subtle = powerful in halftime.",
        ableton: "MIDI track → pitch bend automation lane\nOr: Operator → Pitch LFO → Rate: 2 bars → Amount: ±3–5 semitones",
        why: "Slow pitch movement in halftime creates emotional weight. The note seems to 'settle' into position, which reads as gravity.",
      },
    ],
  },
};

// Map fix buttons to sequence keys
const FIX_MAP = {
  muddy:         'fix_muddy',
  tooQuiet:      'fix_tooQuiet',
  harsh:         'fix_harsh',
  boringDrop:    'fix_boringDrop',
  weakDrums:     'fix_weakDrums',
  bassNotHitting:'fix_bassNotHitting',
};

// Map quick-goal text to sequence keys
const GOAL_KEYWORDS = [
  { terms: ['drop', 'impact', 'harder'],           key: 'fix_boringDrop' },
  { terms: ['bigger', 'bass bigger', 'bigger bass'],key: 'goal_biggerBass' },
  { terms: ['mud', 'muddy', 'cloudy'],              key: 'fix_muddy' },
  { terms: ['bass not', 'not hitting', 'thin'],      key: 'fix_bassNotHitting' },
  { terms: ['drum', 'kick', 'punch'],               key: 'fix_weakDrums' },
  { terms: ['emotional', 'dubstep'],                 key: 'recipe_emotionalDubstep' },
  { terms: ['quiet', 'loud', 'level'],               key: 'fix_tooQuiet' },
  { terms: ['harsh', 'bright', 'ear'],               key: 'fix_harsh' },
];

function resolveGoalToSequence(goalText) {
  const lower = goalText.toLowerCase();
  for (const { terms, key } of GOAL_KEYWORDS) {
    if (terms.some(t => lower.includes(t))) return key;
  }
  // Default: biggest bass issue
  return 'goal_biggerBass';
}

// ─── State ────────────────────────────────────────────────────────────────────

const state = {
  currentView: 'session',
  currentSequenceKey: null,
  currentStepIndex: 0,
  sessionStartTime: Date.now(),
  goal: '',
  bpm: null,
  key: '',
  chaos: 5,
  emotion: 5,
  energy: 7,
  isPlaying: false,
  oscConnected: false,
  tracks: {},
  master: { peakDb: null, isClipping: false },
  alerts: [],
  pomodoro: null,
  pomodoroPhase: 'work',
  pomodoroRemaining: 0,
  soundCritical: true,
  soundWarning: false,
  arrangeSections: [],
  exportChecklist: {},
  ideaLocked: null,
};

// ─── WebSocket ────────────────────────────────────────────────────────────────

let ws = null;
let wsRetryDelay = 1000;

function connectWS() {
  ws = new WebSocket(`ws://${location.host}`);
  ws.addEventListener('open', () => { wsRetryDelay = 1000; });
  ws.addEventListener('message', evt => {
    try { handleServerMessage(JSON.parse(evt.data)); } catch (_) {}
  });
  ws.addEventListener('close', () => {
    setTimeout(connectWS, wsRetryDelay);
    wsRetryDelay = Math.min(wsRetryDelay * 2, 16000);
  });
  ws.addEventListener('error', () => {});
}

function send(obj) {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(obj));
}

function handleServerMessage(msg) {
  switch (msg.type) {
    case 'init':
      state.sessionStartTime = msg.sessionStartTime;
      state.isPlaying = msg.isPlaying;
      state.bpm = msg.bpm;
      state.oscConnected = msg.oscConnected;
      updateOscBadge(msg.oscConnected);
      updatePlayState(msg.isPlaying);
      if (msg.bpm) syncBpmDisplay(msg.bpm);
      if (msg.snapshot) applySnapshot(msg.snapshot);
      if (msg.pomodoroState) applyPomodoroState(msg.pomodoroState);
      break;
    case 'snapshot':
      applySnapshot(msg.data);
      break;
    case 'alerts':
      msg.alerts.forEach(addAlert);
      break;
    case 'oscStatus':
      state.oscConnected = msg.connected;
      updateOscBadge(msg.connected);
      break;
    case 'playState':
      state.isPlaying = msg.isPlaying;
      updatePlayState(msg.isPlaying);
      break;
    case 'tempo':
      state.bpm = msg.bpm;
      syncBpmDisplay(msg.bpm);
      break;
    case 'pomodoroTick':
      state.pomodoroRemaining = msg.remaining;
      state.pomodoroPhase = msg.phase;
      updatePomodoroTick(msg.remaining, msg.phase);
      break;
    case 'pomodoroPhaseChange':
      state.pomodoroPhase = msg.phase;
      onPomodoroPhaseChange(msg.phase);
      audio.playChime();
      break;
    case 'pomodoroState':
      applyPomodoroState(msg.state);
      break;
    case 'sessionReset':
      state.sessionStartTime = msg.sessionStartTime;
      break;
  }
}

// ─── Snapshot → Health meters ─────────────────────────────────────────────────

function dbToPercent(db) {
  if (db === null || !isFinite(db)) return 0;
  return Math.max(0, Math.min(100, ((Math.max(-60, db) + 60) / 60) * 100));
}

function formatDb(db) {
  if (db === null || !isFinite(db)) return '—';
  return `${db > 0 ? '+' : ''}${db.toFixed(1)}`;
}

function applySnapshot(snapshot) {
  if (snapshot.master) {
    state.master = snapshot.master;
    const fill = document.getElementById('healthFillMaster');
    const db   = document.getElementById('healthDbMaster');
    const clip = document.getElementById('healthClipMaster');
    if (fill) fill.style.width = dbToPercent(snapshot.master.peakDb) + '%';
    if (db)   db.textContent   = formatDb(snapshot.master.peakDb);
    if (clip) clip.classList.toggle('active', !!snapshot.master.isClipping);

    // Update topbar BPM if server has it
    if (state.bpm) syncBpmDisplay(state.bpm);
  }

  for (const t of snapshot.tracks || []) {
    state.tracks[t.index] = t;
    ensureHealthTrack(t);
    const fill = document.getElementById(`hfill-${t.index}`);
    const db   = document.getElementById(`hdb-${t.index}`);
    const clip = document.getElementById(`hclip-${t.index}`);
    if (fill) fill.style.width = dbToPercent(t.peakDb) + '%';
    if (db)   db.textContent   = formatDb(t.peakDb);
    if (clip) clip.classList.toggle('active', !!t.hasClipLatch);

    const row = document.getElementById(`htrack-${t.index}`);
    if (row) row.classList.toggle('muted', !!t.isMuted);
  }
}

function ensureHealthTrack(t) {
  const id = `htrack-${t.index}`;
  if (document.getElementById(id)) return;
  const container = document.getElementById('healthTracks');
  const row = document.createElement('div');
  row.className = 'health-track';
  row.id = id;
  row.innerHTML = `
    <div class="health-track-name" title="${esc(t.name)}">${esc(t.name)}</div>
    <div class="health-meter-wrap">
      <div class="health-meter"><div class="health-fill" id="hfill-${t.index}"></div></div>
      <span class="health-db" id="hdb-${t.index}">—</span>
    </div>
    <div class="health-clip active-on-clip" id="hclip-${t.index}" title="Click to reset">!</div>
  `;
  row.querySelector('.active-on-clip').addEventListener('click', () => {
    send({ type: 'clearClip', index: t.index });
    row.querySelector('.active-on-clip').classList.remove('active');
  });
  container.appendChild(row);
}

// ─── Alerts ───────────────────────────────────────────────────────────────────

function addAlert(alert) {
  if (state.alerts.find(a => a.id === alert.id)) return;
  state.alerts.unshift(alert);
  if (state.alerts.length > 30) state.alerts.pop();

  renderAlert(alert);
  updateAlertBadge(state.alerts.length);

  if (alert.severity === 'critical' && state.soundCritical)  audio.playClip();
  if (alert.severity === 'warning'  && state.soundWarning)   audio.playWarn();
}

function renderAlert(alert) {
  const feed = document.getElementById('rpAlertsFeed');
  const empty = feed.querySelector('.rp-alerts-empty');
  if (empty) empty.remove();

  const item = document.createElement('div');
  item.className = `rp-alert-item ${alert.severity}`;
  item.innerHTML = `
    <div>
      <div class="rp-alert-target">${esc(alert.target)}</div>
      <div class="rp-alert-title">${esc(alert.title)}</div>
      <div class="rp-alert-action">${esc(alert.action)}</div>
    </div>
  `;
  feed.insertBefore(item, feed.firstChild);

  // Auto-prune
  const items = feed.querySelectorAll('.rp-alert-item');
  if (items.length > 15) items[items.length - 1].remove();
}

function clearAlerts() {
  state.alerts = [];
  const feed = document.getElementById('rpAlertsFeed');
  feed.innerHTML = '<div class="rp-alerts-empty">All clear ✅</div>';
  updateAlertBadge(0);
}

function updateAlertBadge(count) {
  const badge = document.getElementById('rpAlertBadge');
  if (count > 0) {
    badge.textContent = count > 99 ? '99+' : count;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

// ─── Play state & status ─────────────────────────────────────────────────────

function updatePlayState(playing) {
  const dot   = document.getElementById('playDot');
  const label = document.getElementById('playLabel');
  if (dot)   dot.classList.toggle('playing', playing);
  if (label) label.textContent = playing ? 'Playing' : 'Stopped';
}

function syncBpmDisplay(bpm) {
  const el = document.getElementById('topBpm');
  const rp = document.getElementById('rpBpm');
  if (el) el.textContent = Math.round(bpm);
  // Don't override manual input unless field is empty
  if (rp && !rp.value) rp.value = Math.round(bpm);
}

function updateOscBadge(connected) {
  const badge = document.getElementById('oscBadge');
  const label = document.getElementById('oscLabel');
  if (badge) badge.className = 'osc-badge ' + (connected ? 'live' : '');
  if (label) label.textContent = connected ? 'Ableton Live' : 'Simulating';
}

// ─── Navigation ───────────────────────────────────────────────────────────────

function switchView(viewId) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.zone-btn').forEach(b => b.classList.remove('active'));

  const view = document.getElementById(`view-${viewId}`);
  if (view) view.classList.add('active');

  const btn = document.querySelector(`.zone-btn[data-view="${viewId}"]`);
  if (btn) btn.classList.add('active');

  state.currentView = viewId;

  // Reset fix mode back to grid when re-entering
  if (viewId === 'fix') resetFixMode();
}

// ─── Step Mode ────────────────────────────────────────────────────────────────

function launchSequence(key, goalText) {
  const seq = SEQUENCES[key];
  if (!seq) return;

  state.currentSequenceKey = key;
  state.currentStepIndex = 0;
  state.goal = goalText || seq.title;

  // Update right panel goal display
  document.getElementById('rpGoalDisplay').textContent = state.goal;

  // Show step mode in session view
  document.getElementById('goalSetup').classList.add('hidden');
  document.getElementById('stepMode').classList.remove('hidden');
  document.getElementById('sequenceComplete').classList.add('hidden');
  document.getElementById('stepCard').classList.remove('hidden');
  document.getElementById('stepMode').querySelectorAll('.step-progress-wrap, .step-actions, .upcoming-steps').forEach(el => el.classList.remove('hidden'));

  // Set header
  document.getElementById('stepGoalIcon').textContent = seq.icon;
  document.getElementById('stepGoalTitle').textContent = seq.title;
  document.getElementById('stepTotal').textContent = seq.steps.length;

  renderStep(0);
  switchView('session');
}

function renderStep(index) {
  const seq = SEQUENCES[state.currentSequenceKey];
  if (!seq) return;
  const step = seq.steps[index];
  const total = seq.steps.length;

  // Header counter
  document.getElementById('stepCurrent').textContent = index + 1;

  // Card content
  document.getElementById('stepCardNumber').textContent = `STEP ${index + 1} OF ${total}`;
  document.getElementById('stepCardAction').textContent = step.action;
  document.getElementById('stepCardDetail').textContent = step.detail;
  document.getElementById('stepAbletonText').textContent = step.ableton || '';
  document.getElementById('stepWhyText').textContent = step.why || '';

  // Animate card
  const card = document.getElementById('stepCard');
  card.style.animation = 'none';
  card.offsetHeight; // reflow
  card.style.animation = '';

  // Progress bar
  const pct = ((index + 1) / total) * 100;
  document.getElementById('stepProgressFill').style.width = pct + '%';

  // Prev / next buttons
  document.getElementById('prevStepBtn').disabled = index === 0;
  const nextBtn = document.getElementById('nextStepBtn');
  nextBtn.textContent = index === total - 1 ? '✅ Complete mission' : 'Done → Next step';

  // Upcoming list
  const list = document.getElementById('upcomingList');
  list.innerHTML = '';
  const upcoming = seq.steps.slice(index + 1, index + 4);
  if (upcoming.length === 0) {
    document.getElementById('upcomingSteps').style.opacity = '0';
  } else {
    document.getElementById('upcomingSteps').style.opacity = '1';
    upcoming.forEach((s, i) => {
      const item = document.createElement('div');
      item.className = 'upcoming-item';
      item.innerHTML = `<span class="upcoming-num">${index + 2 + i}</span>${esc(s.action)}`;
      list.appendChild(item);
    });
  }
}

function advanceStep() {
  const seq = SEQUENCES[state.currentSequenceKey];
  if (!seq) return;

  const next = state.currentStepIndex + 1;
  if (next >= seq.steps.length) {
    completeSequence();
    return;
  }
  state.currentStepIndex = next;
  renderStep(next);
}

function goBackStep() {
  if (state.currentStepIndex <= 0) return;
  state.currentStepIndex--;
  renderStep(state.currentStepIndex);
}

function completeSequence() {
  document.getElementById('stepCard').classList.add('hidden');
  document.getElementById('stepMode').querySelectorAll('.step-progress-wrap, .step-actions, .upcoming-steps').forEach(el => el.classList.add('hidden'));
  document.getElementById('sequenceComplete').classList.remove('hidden');
}

function resetToGoalSetup() {
  state.currentSequenceKey = null;
  state.currentStepIndex = 0;
  document.getElementById('goalSetup').classList.remove('hidden');
  document.getElementById('stepMode').classList.add('hidden');
  document.getElementById('goalInput').value = '';
}

// ─── Fix Mode ─────────────────────────────────────────────────────────────────

function resetFixMode() {
  document.getElementById('fixStepContainer').classList.add('hidden');
  document.querySelector('.fix-grid').classList.remove('hidden');
  document.querySelector('#view-fix .view-header').classList.remove('hidden');
}

// ─── Arrange Mode ────────────────────────────────────────────────────────────

const SECTION_COLORS = {
  'Intro': 'sec-intro',
  'Build': 'sec-build',
  'Drop': 'sec-drop',
  'Break': 'sec-break',
  'Second Drop': 'sec-second-drop',
  'Outro': 'sec-outro',
  'Verse': 'sec-verse',
  'Custom': 'sec-custom',
};

function addArrangeSection(name) {
  if (name === 'Custom') {
    const custom = prompt('Section name:');
    if (!custom) return;
    name = custom;
  }
  const section = { id: Date.now(), name, bars: 8, note: '' };
  state.arrangeSections.push(section);
  renderArrangeSections();
  saveArrange();
}

function renderArrangeSections() {
  const container = document.getElementById('arrangeSections');
  container.innerHTML = '';
  state.arrangeSections.forEach((s, i) => {
    const colorClass = SECTION_COLORS[s.name] || 'sec-custom';
    const div = document.createElement('div');
    div.className = 'arrange-section';
    div.dataset.id = s.id;
    div.innerHTML = `
      <div class="arrange-section-color ${colorClass}"></div>
      <div class="arrange-section-info">
        <div class="arrange-section-name">${esc(s.name)}</div>
        <div style="display:flex;gap:8px;align-items:center;margin-top:4px">
          <input type="number" class="arrange-section-bars-input" value="${s.bars}" min="1" max="128" title="Bars" />
          <span style="font-size:10px;color:var(--text-3)">bars</span>
          <input type="text" class="arrange-section-note-input" value="${esc(s.note)}" placeholder="Notes…" />
        </div>
      </div>
      <div class="arrange-section-actions">
        <button class="icon-btn-sm" data-remove="${i}" title="Remove">✕</button>
        ${i > 0 ? `<button class="icon-btn-sm" data-up="${i}" title="Move up">↑</button>` : ''}
        ${i < state.arrangeSections.length - 1 ? `<button class="icon-btn-sm" data-down="${i}" title="Move down">↓</button>` : ''}
      </div>
    `;

    div.querySelector('.arrange-section-bars-input').addEventListener('change', e => {
      state.arrangeSections[i].bars = parseInt(e.target.value) || 8;
      saveArrange();
    });
    div.querySelector('.arrange-section-note-input').addEventListener('input', e => {
      state.arrangeSections[i].note = e.target.value;
      saveArrange();
    });
    div.querySelectorAll('[data-remove]').forEach(btn => {
      btn.addEventListener('click', () => { state.arrangeSections.splice(i, 1); renderArrangeSections(); saveArrange(); });
    });
    div.querySelectorAll('[data-up]').forEach(btn => {
      btn.addEventListener('click', () => {
        [state.arrangeSections[i - 1], state.arrangeSections[i]] = [state.arrangeSections[i], state.arrangeSections[i - 1]];
        renderArrangeSections(); saveArrange();
      });
    });
    div.querySelectorAll('[data-down]').forEach(btn => {
      btn.addEventListener('click', () => {
        [state.arrangeSections[i], state.arrangeSections[i + 1]] = [state.arrangeSections[i + 1], state.arrangeSections[i]];
        renderArrangeSections(); saveArrange();
      });
    });

    container.appendChild(div);
  });
}

function saveArrange() {
  try { localStorage.setItem('xeltrex_arrange', JSON.stringify(state.arrangeSections)); } catch (_) {}
}
function loadArrange() {
  try { state.arrangeSections = JSON.parse(localStorage.getItem('xeltrex_arrange') || '[]'); } catch (_) {}
}

// ─── Ideas Mode ───────────────────────────────────────────────────────────────

const energyDescs = ['', 'Super chill', 'Chill', 'Low energy', 'Moderate', 'Medium', 'Building', 'High energy', 'Very high', 'Intense', 'Maximum chaos'];

function updateEnergyDisplay(val) {
  document.getElementById('energyValue').textContent = val;
  document.getElementById('energyDesc').textContent = energyDescs[val] || '';
  state.energy = parseInt(val);
  // Update topbar energy bars
  const bars = document.querySelectorAll('#topEnergy span');
  bars.forEach((b, i) => {
    b.style.background = i < Math.round(val / 2) ? 'var(--blue)' : 'var(--border-h)';
  });
}

function lockIdea() {
  const genre   = document.querySelector('.tag-opt.active[data-group="genre"]')?.textContent || '—';
  const vibe    = document.querySelector('.tag-opt.active[data-group="vibe"]')?.textContent || '—';
  const drop    = document.querySelector('.tag-opt.active[data-group="drop"]')?.textContent || '—';
  const energy  = document.getElementById('energySlider').value;
  const ref     = document.getElementById('referenceInput').value || '—';
  const goal    = document.getElementById('sessionGoalInput').value || '—';

  state.ideaLocked = { genre, vibe, drop, energy, ref, goal };

  const display = document.getElementById('lockedIdea');
  const content = document.getElementById('lockedContent');
  content.innerHTML = `
    <strong>${esc(genre)}</strong> · ${esc(vibe)} · ${esc(drop)} drop · Energy ${esc(energy)}/10<br>
    Reference: <em>${esc(ref)}</em><br>
    Goal: <em>${esc(goal)}</em>
  `;
  display.classList.remove('hidden');

  // Update topbar key display
  document.getElementById('topKey').textContent = document.getElementById('rpKey').value || '—';

  // Sync to goal input if session goal is set
  if (goal !== '—') {
    state.goal = goal;
    document.getElementById('goalInput').value = goal;
    document.getElementById('rpGoalDisplay').textContent = goal;
  }

  try { localStorage.setItem('xeltrex_idea', JSON.stringify(state.ideaLocked)); } catch (_) {}
}

function loadSavedIdea() {
  try {
    const saved = JSON.parse(localStorage.getItem('xeltrex_idea'));
    if (!saved) return;
    state.ideaLocked = saved;
    document.getElementById('lockedContent').innerHTML = `
      <strong>${esc(saved.genre)}</strong> · ${esc(saved.vibe)} · ${esc(saved.drop)} drop · Energy ${esc(saved.energy)}/10<br>
      Reference: <em>${esc(saved.ref)}</em><br>
      Goal: <em>${esc(saved.goal)}</em>
    `;
    document.getElementById('lockedIdea').classList.remove('hidden');
  } catch (_) {}
}

// ─── Export Checklist ─────────────────────────────────────────────────────────

function loadExportChecklist() {
  try { Object.assign(state.exportChecklist, JSON.parse(localStorage.getItem('xeltrex_export') || '{}')); } catch (_) {}
  document.querySelectorAll('.export-item').forEach(item => {
    const id = item.dataset.id;
    if (state.exportChecklist[id]) item.classList.add('done');
  });
  updateExportProgress();
}

function toggleExportItem(item) {
  const id = item.dataset.id;
  const done = !item.classList.contains('done');
  item.classList.toggle('done', done);
  state.exportChecklist[id] = done;
  try { localStorage.setItem('xeltrex_export', JSON.stringify(state.exportChecklist)); } catch (_) {}
  updateExportProgress();
}

function updateExportProgress() {
  const items = document.querySelectorAll('.export-item');
  const done  = document.querySelectorAll('.export-item.done').length;
  const total = items.length;
  document.getElementById('exportFill').style.width = (total ? (done / total) * 100 : 0) + '%';
  document.getElementById('exportCount').textContent = `${done} / ${total} done`;
}

function resetExportChecklist() {
  state.exportChecklist = {};
  try { localStorage.removeItem('xeltrex_export'); } catch (_) {}
  document.querySelectorAll('.export-item').forEach(i => i.classList.remove('done'));
  updateExportProgress();
}

// ─── Pomodoro ─────────────────────────────────────────────────────────────────

function applyPomodoroState(s) {
  state.pomodoro = s;
  const phaseTag = document.getElementById('rpPomoPhase');
  const startBtn = document.getElementById('rpPomoStart');
  const stopBtn  = document.getElementById('rpPomoStop');
  if (!s) {
    phaseTag.textContent = 'OFF';
    phaseTag.className = 'pomo-phase-tag';
    startBtn.disabled = false;
    stopBtn.disabled = true;
    const workMin = document.getElementById('rpWorkMin').value || 25;
    document.getElementById('rpPomoTime').textContent = `${String(workMin).padStart(2,'0')}:00`;
    return;
  }
  startBtn.disabled = true;
  stopBtn.disabled = false;
  phaseTag.textContent = s.phase === 'work' ? 'WORK' : 'BREAK';
  phaseTag.className = `pomo-phase-tag ${s.phase}`;
}

function updatePomodoroTick(remaining, phase) {
  const secs = Math.floor(remaining / 1000);
  const m = Math.floor(secs / 60).toString().padStart(2, '0');
  const s = (secs % 60).toString().padStart(2, '0');
  document.getElementById('rpPomoTime').textContent = `${m}:${s}`;

  const phaseTag = document.getElementById('rpPomoPhase');
  phaseTag.textContent = phase === 'work' ? 'WORK' : 'BREAK';
  phaseTag.className = `pomo-phase-tag ${phase}`;
}

function onPomodoroPhaseChange(phase) {
  const phaseTag = document.getElementById('rpPomoPhase');
  phaseTag.textContent = phase === 'work' ? 'WORK' : 'BREAK';
  phaseTag.className = `pomo-phase-tag ${phase}`;

  if (phase === 'break') {
    addAlert({
      id: `pomo_break_${Date.now()}`,
      severity: 'info',
      category: 'adhd',
      target: 'Focus Timer',
      title: '🎉 Break time — step away',
      message: 'Rest your ears. Hydrate. Look somewhere further than your screen.',
      action: 'Come back fresh in a few minutes.',
      timestamp: Date.now(),
    });
  }
}

// ─── Session Timer ────────────────────────────────────────────────────────────

function startSessionTimer() {
  setInterval(() => {
    const ms = Date.now() - state.sessionStartTime;
    const m  = Math.floor(ms / 60000).toString().padStart(2, '0');
    const s  = Math.floor((ms % 60000) / 1000).toString().padStart(2, '0');
    const el = document.getElementById('sidebarTimer');
    if (el) el.textContent = `${m}:${s}`;
  }, 1000);
}

// ─── Audio ────────────────────────────────────────────────────────────────────

const audio = (() => {
  let ctx = null;
  function getCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    return ctx;
  }
  function tone(freq, dur, gain = 0.12, type = 'sine') {
    try {
      const c = getCtx();
      const o = c.createOscillator();
      const g = c.createGain();
      o.connect(g); g.connect(c.destination);
      o.frequency.value = freq; o.type = type;
      g.gain.setValueAtTime(gain, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
      o.start(c.currentTime); o.stop(c.currentTime + dur);
    } catch (_) {}
  }
  return {
    playClip() { tone(880, 0.12, 0.18, 'square'); setTimeout(() => tone(660, 0.1, 0.14, 'square'), 140); },
    playWarn() { tone(440, 0.2, 0.1); },
    playChime() {
      tone(523, 0.3, 0.1); setTimeout(() => tone(659, 0.3, 0.1), 180); setTimeout(() => tone(784, 0.5, 0.1), 360);
    },
  };
})();

// ─── Settings ─────────────────────────────────────────────────────────────────

function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem('xeltrex_settings') || '{}');
    if (s.reduceMotion) document.body.classList.add('reduce-motion');
    if (s.highContrast)  document.body.classList.add('high-contrast');
    state.soundCritical = s.soundCritical !== false;
    state.soundWarning  = !!s.soundWarning;
    document.getElementById('reduceMotionToggle').checked = !!s.reduceMotion;
    document.getElementById('highContrastToggle').checked = !!s.highContrast;
    document.getElementById('soundCriticalToggle').checked = state.soundCritical;
    document.getElementById('soundWarningToggle').checked  = state.soundWarning;
  } catch (_) {}
}

function saveSettings() {
  const rm = document.getElementById('reduceMotionToggle').checked;
  const hc = document.getElementById('highContrastToggle').checked;
  state.soundCritical = document.getElementById('soundCriticalToggle').checked;
  state.soundWarning  = document.getElementById('soundWarningToggle').checked;
  document.body.classList.toggle('reduce-motion', rm);
  document.body.classList.toggle('high-contrast',  hc);
  try {
    localStorage.setItem('xeltrex_settings', JSON.stringify({
      reduceMotion: rm, highContrast: hc,
      soundCritical: state.soundCritical, soundWarning: state.soundWarning,
    }));
  } catch (_) {}
}

// ─── Notes persistence ────────────────────────────────────────────────────────

function loadNotes() {
  try {
    const notes = localStorage.getItem('xeltrex_notes') || '';
    document.getElementById('rpNotes').value = notes;
  } catch (_) {}
}
function saveNotes(val) {
  try { localStorage.setItem('xeltrex_notes', val); } catch (_) {}
}

// ─── Utility ──────────────────────────────────────────────────────────────────

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ─── Event Wiring ─────────────────────────────────────────────────────────────

function wireEvents() {

  // Sidebar navigation
  document.querySelectorAll('.zone-btn[data-view]').forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  // Session: set goal
  document.getElementById('setGoalBtn').addEventListener('click', () => {
    const text = document.getElementById('goalInput').value.trim();
    if (!text) return;
    const key = resolveGoalToSequence(text);
    launchSequence(key, text);
  });
  document.getElementById('goalInput').addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      document.getElementById('setGoalBtn').click();
    }
  });

  // Quick goal buttons
  document.querySelectorAll('.quick-goal-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const goalText = btn.dataset.goal;
      const key = resolveGoalToSequence(goalText);
      launchSequence(key, goalText);
    });
  });

  // Step mode navigation
  document.getElementById('nextStepBtn').addEventListener('click', advanceStep);
  document.getElementById('prevStepBtn').addEventListener('click', goBackStep);
  document.getElementById('backToGoalBtn').addEventListener('click', resetToGoalSetup);
  document.getElementById('newMissionBtn').addEventListener('click', resetToGoalSetup);

  // Complete screen "Switch to Fix" button
  document.querySelectorAll('.complete-actions [data-view]').forEach(btn => {
    btn.addEventListener('click', () => {
      resetToGoalSetup();
      switchView(btn.dataset.view);
    });
  });

  // Fix mode cards
  document.querySelectorAll('.fix-card').forEach(card => {
    card.addEventListener('click', () => {
      const fixKey = FIX_MAP[card.dataset.fix];
      if (!fixKey) return;
      launchSequence(fixKey, card.querySelector('.fix-name').textContent);
    });
  });

  // Arrange mode
  document.querySelectorAll('.add-section-btn').forEach(btn => {
    btn.addEventListener('click', () => addArrangeSection(btn.dataset.section));
  });
  document.getElementById('clearArrangeBtn').addEventListener('click', () => {
    if (confirm('Clear all sections?')) {
      state.arrangeSections = [];
      renderArrangeSections();
      saveArrange();
    }
  });

  // Recipe cards → step mode
  document.querySelectorAll('.recipe-card').forEach(card => {
    card.addEventListener('click', () => {
      const key = 'recipe_' + card.dataset.recipe;
      const seq = SEQUENCES[key];
      if (seq) launchSequence(key, seq.title);
    });
  });

  // Ideas mode
  document.querySelectorAll('.tag-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.dataset.group;
      document.querySelectorAll(`.tag-opt[data-group="${group}"]`).forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
  document.getElementById('energySlider').addEventListener('input', e => updateEnergyDisplay(e.target.value));
  document.getElementById('lockIdeaBtn').addEventListener('click', lockIdea);
  document.getElementById('loadIdeaBtn').addEventListener('click', loadSavedIdea);

  // Export checklist
  document.querySelectorAll('.export-item').forEach(item => {
    const toggle = () => toggleExportItem(item);
    item.querySelector('.check-btn').addEventListener('click', e => { e.stopPropagation(); toggle(); });
    item.addEventListener('click', toggle);
  });
  document.getElementById('resetExportBtn').addEventListener('click', resetExportChecklist);

  // Export format tags
  document.querySelectorAll('.export-format-row .tag-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.export-format-row .tag-opt').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Right panel: BPM input
  document.getElementById('rpBpm').addEventListener('input', e => {
    state.bpm = parseFloat(e.target.value) || null;
    if (state.bpm) document.getElementById('topBpm').textContent = Math.round(state.bpm);
  });

  // Right panel: Key input
  document.getElementById('rpKey').addEventListener('input', e => {
    state.key = e.target.value;
    document.getElementById('topKey').textContent = state.key || '—';
  });

  // Chaos & emotion sliders
  document.getElementById('chaosSlider').addEventListener('input', e => {
    state.chaos = parseInt(e.target.value);
    document.getElementById('chaosVal').textContent = state.chaos;
  });
  document.getElementById('emotionSlider').addEventListener('input', e => {
    state.emotion = parseInt(e.target.value);
    document.getElementById('emotionVal').textContent = state.emotion;
  });

  // Notes
  document.getElementById('rpNotes').addEventListener('input', e => saveNotes(e.target.value));

  // Clear clips
  document.getElementById('clearClipsBtn').addEventListener('click', () => {
    send({ type: 'clearClip', index: 'master' });
    Object.keys(state.tracks).forEach(i => send({ type: 'clearClip', index: parseInt(i) }));
    document.querySelectorAll('.health-clip, .active-on-clip').forEach(el => el.classList.remove('active'));
  });

  // Clear alerts
  document.getElementById('rpClearAlertsBtn').addEventListener('click', clearAlerts);

  // Pomodoro
  document.getElementById('rpPomoStart').addEventListener('click', () => {
    send({
      type: 'startPomodoro',
      workMinutes: parseInt(document.getElementById('rpWorkMin').value) || 25,
      breakMinutes: parseInt(document.getElementById('rpBreakMin').value) || 5,
    });
  });
  document.getElementById('rpPomoStop').addEventListener('click', () => send({ type: 'stopPomodoro' }));

  // Focus mode
  document.getElementById('focusBtn').addEventListener('click', () => {
    document.body.classList.toggle('focus-mode');
    const active = document.body.classList.contains('focus-mode');
    document.getElementById('focusBtn').querySelector('.zone-label').textContent = active ? 'Unfocus' : 'Focus';
  });

  // Settings modal
  document.getElementById('settingsBtn').addEventListener('click', () => {
    document.getElementById('settingsModal').classList.remove('hidden');
  });
  document.getElementById('closeSettingsBtn').addEventListener('click', () => {
    document.getElementById('settingsModal').classList.add('hidden');
    saveSettings();
  });
  document.getElementById('settingsModal').addEventListener('click', e => {
    if (e.target === e.currentTarget) { e.currentTarget.classList.add('hidden'); saveSettings(); }
  });
  ['reduceMotionToggle','highContrastToggle','soundCriticalToggle','soundWarningToggle'].forEach(id => {
    document.getElementById(id).addEventListener('change', saveSettings);
  });

  // Reset session
  document.getElementById('resetSessionBtn').addEventListener('click', () => {
    send({ type: 'resetSession' });
    state.sessionStartTime = Date.now();
  });

  // Focus mode CSS
  const focusStyle = document.createElement('style');
  focusStyle.textContent = `
    body.focus-mode .right-panel { display: none; }
    body.focus-mode .workspace { grid-template-columns: var(--sidebar-w) 1fr; }
  `;
  document.head.appendChild(focusStyle);

  // Keyboard shortcuts
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'f' || e.key === 'F') document.getElementById('focusBtn').click();
    if (e.key === 'Escape') {
      document.getElementById('settingsModal').classList.add('hidden');
      saveSettings();
    }
    if (e.key === 'ArrowRight' && state.currentSequenceKey && state.currentView === 'session') advanceStep();
    if (e.key === 'ArrowLeft'  && state.currentSequenceKey && state.currentView === 'session') goBackStep();
  });
}

// ─── Init ─────────────────────────────────────────────────────────────────────

function init() {
  wireEvents();
  loadSettings();
  loadNotes();
  loadArrange();
  loadSavedIdea();
  loadExportChecklist();
  startSessionTimer();
  updateEnergyDisplay(7);
  renderArrangeSections();
  connectWS();
}

init();
