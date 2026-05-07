# Chess Sampler — Max for Live Device

An 8×8 chessboard instrument where moving pieces triggers sample playback. Each of the six piece types plays its assigned sample differently, creating a spatial, game-driven sampler.

---

## Files

| File | Role |
|------|------|
| `chess_sampler.maxpat` | The complete Max / Max for Live patch |
| `chess_board.js` | `jsui` script — board rendering, click logic, state |

Place both files in the same folder. Max resolves `chess_board.js` from the patch's search path automatically.

---

## How to Use

1. **Open** `chess_sampler.maxpat` in Max 8 (or drag `.amxd` into a Live track after saving as M4L).
2. **Drag** six audio files — one per piece type — onto the coloured sample slots at the bottom.
3. **Select a piece type** from the dropdown (Pawn is the default).
4. **Click an empty square** to place a piece; its coloured token appears on the board.
5. **Click a piece** to select it (square turns green).
6. **Click any other square** to move it — playback fires immediately.
7. Use **Clear Board** / **Standard Setup** to reset or load the classic chess starting position (all 32 pieces placed).

---

## Patch Architecture — Step by Step

```
┌─────────────────────────────────────────────────────────────────────┐
│ PRESENTATION VIEW  (what you see)                                   │
│                                                                     │
│  [jsui chess_board.js 320×320]   [PIECE TYPE umenu]                │
│                                  [clearBoard] [setupPosition]       │
│                                  [status comment]                   │
│  [Pawn][Knight][Bishop][Rook][Queen][King]  ← live.drop slots       │
│                                            [live.gain~] [OUTPUT]   │
└─────────────────────────────────────────────────────────────────────┘
         │ outlet 0                    │ outlet 1
         │ movement list               │ status string
         ▼                             ▼
  [route 1 2 3 4 5 6]          [prepend set] → [comment]
         │
  ┌──┬──┬──┬──┬──┬──┐
  P  N  B  R  Q  K    (one outlet per piece type)
  │  │  │  │  │  │
  │ [delay 125ms]     ← Knight gets a rhythmic offset
  │  │  │  │  │  │
 [t 1][t 1] …        ← convert any list to integer 1
  │  │  │  │  │  │
 [groove~ piece_N …] ← one per type, different args
  └──┴──┴──┴──┴──┘
       │  (audio signals)
  [+~][+~][+~][+~][+~]   ← binary-tree sum (5 adders for 6 voices)
         │
      [*~ 0.2]            ← headroom guard (−14 dB)
         │
    [live.gain~]          ← track-level fader visible in presentation
         │
     [plugout~]           ← sends audio to the Live track
```

---

## Section 1 — The Board (`jsui` + `chess_board.js`)

`jsui` is Max's JavaScript-powered canvas object. It runs `chess_board.js` which does three things:

### Rendering (`paint()`)
- Draws the 8×8 checkerboard pattern in warm brown tones.
- Each of the 6 piece types is represented by a uniquely-coloured token (circle) with a letter symbol (P N B R Q K).
- File labels (a–h) and rank numbers (1–8) are drawn along the edges.
- The selected piece square turns bright green; hover highlights appear on occupied squares.

### Board state
- A flat 64-element JavaScript array (`board[]`) stores the piece type (0 = empty, 1–6 = piece) at every cell.
- `idx(col, row)` converts 2-D coordinates to the array index.

### Two-click interaction
- **Phase 1 — click with nothing selected:**
  - If the cell contains a piece → select it (remember `selectedCell` and `selectedPiece`).
  - If the cell is empty → place the currently active piece type.
- **Phase 2 — click with a piece selected:**
  - Same cell → deselect.
  - Different cell → move piece, fire `outlet(0, pieceType, fromCol, fromRow, toCol, toRow)`.

### External messages (sent from the patch into `jsui`)
| Message | Effect |
|---------|--------|
| `setPieceType <n>` | Sets the active placement type (n = 0–5, umenu output) |
| `clearBoard` | Empties the board array and redraws |
| `setupPosition` | Loads the standard 32-piece chess opening position |

### Outlets
| Outlet | Type | Content |
|--------|------|---------|
| 0 | list | `piece_type from_col from_row to_col to_row` |
| 1 | symbol | Status string for display |

---

## Section 2 — Piece-Type Routing (`route 1 2 3 4 5 6`)

`route` inspects the **first element** of the incoming list and routes the remainder to the matching outlet:

```
Input:  3  2  4  5  6   (Bishop moved from e5 to f7)
                │
        route 1 2 3 4 5 6
                │
         outlet 2  →  2  4  5  6   (from_col from_row to_col to_row)
```

The six outlets correspond to Pawn (0), Knight (1), Bishop (2), Rook (3), Queen (4), King (5). A seventh outlet passes through unmatched messages.

---

## Section 3 — Trigger Conversion (`t 1`)

Each route outlet feeds a `t 1` (trigger) object. `t 1` converts **any input** — including a list — into the integer `1`, which is exactly what `groove~` needs to start playback.

```
[route outlet]  →  [t 1]  →  1  →  [groove~ piece_N …]
                                       inlet 0: start/stop
```

---

## Section 4 — Knight Delay (`delay 125`)

The Knight's route outlet passes through `delay 125` before reaching `t 1`. This creates a 125 ms offset (≈ 1/16 note at 120 BPM), giving Knights a syncopated, "off-the-beat" feel.

To make this transport-accurate, replace `delay 125` with a calculation based on `transport` tempo:

```max
[transport]  →  outlet 2 (BPM)  →  [expr 60000. / $f1 / 16]  →  [delay]
```

The `metro 250` and `transport` objects already in the patch provide the infrastructure for this extension.

---

## Section 5 — Sample Buffers and Loading

Each piece type owns a named `buffer~` and a matching `groove~`:

| Piece | Buffer name | `groove~` creation args | Playback behaviour |
|-------|-------------|-------------------------|--------------------|
| Pawn | `piece_1` | `groove~ piece_1 0` | One-shot, ×1.0 speed |
| Knight | `piece_2` | `groove~ piece_2 0` | One-shot, ×1.0, +125 ms delay |
| Bishop | `piece_3` | `groove~ piece_3 0` | One-shot, ×0.75 (lower pitch) |
| Rook | `piece_4` | `groove~ piece_4 1` | **Looping**, ×1.0 |
| Queen | `piece_5` | `groove~ piece_5 0` | One-shot, ×2.0 (raised pitch) |
| King | `piece_6` | `groove~ piece_6 1` | **Looping**, ×0.5 (slow, sub) |

The second argument to `groove~` (0 or 1) controls looping at object creation time.

**Loading a sample:**
```
[live.drop]  →  [prepend read]  →  [buffer~ piece_N]
```
`live.drop` outputs the full file path when you drag a file onto it. `prepend read` builds the message `read /path/to/file`, which tells `buffer~` to load the audio into RAM.

**Speed initialisation (on load):**
```
[loadbang]  →  [message 0.75]  →  [groove~ piece_3 inlet 1]
```
`loadbang` fires on patch load and sends each `groove~` its speed value via its second inlet. Speeds are: 1.0 / 1.0 / 0.75 / 1.0 / 2.0 / 0.5.

---

## Section 6 — Mixing and Output

Six audio streams (one per groove~) are summed with a binary tree of `+~` objects:

```
[groove~_Pawn]  [groove~_Knight]        → +~  (A)
[groove~_Bishop][groove~_Rook]          → +~  (B)
[groove~_Queen] [groove~_King]          → +~  (C)
              (A) + (B)                 → +~  (D)
              (D) + (C)                 → +~  (E)   ← full mix
                    (E) × 0.2           → *~        ← −14 dB headroom
                         → [live.gain~] → [plugout~]
```

`*~ 0.2` prevents clipping when all six voices play simultaneously (6 voices at full scale = +15 dB over 0 dBFS; ×0.2 ≈ −14 dB gives comfortable headroom).

`live.gain~` is the standard M4L fader widget — it appears in the device's presentation view and in Live's device title bar.

`plugout~` routes the stereo signal to the Live audio track.

---

## Section 7 — Transport Sync

The `transport` object (no arguments) queries Live's transport state. Its outlets deliver:
- Outlet 0 — running state (0/1)
- Outlet 1 — current beat position
- Outlet 2 — BPM (tempo)
- Outlet 3 — time signature numerator
- Outlet 4 — time signature list

The BPM feeds `number~` for the display in the presentation view. The `metro 250` (started by `live.thisdevice` init bang) pulses at the Knight quantise grid. You can wire this metro into a `delay` to replace the hardcoded 125 ms with tempo-accurate quantisation.

---

## Piece Playback Reference

| Piece | Token | Colour | Sonic Character |
|-------|-------|--------|-----------------|
| **Pawn** | P | Cream | Dry, one-shot trigger — the workhorse hit |
| **Knight** | N | Sky blue | Offset by 125 ms — syncopated attack |
| **Bishop** | B | Lavender | 3/4 speed — pitched-down, darker texture |
| **Rook** | R | Gold | Looping — sustained drone/pad, retriggers on next move |
| **Queen** | Q | Mint | 2× speed — high-pitched, aggressive transient |
| **King** | K | Rose | Half-speed loop — deep, slow-moving bass or atmosphere |

---

## Saving as a Max for Live Device

1. In Max, open `chess_sampler.maxpat`.
2. Go to **File → Save As…** and choose **.amxd** (Max for Live Device).
3. Make sure `chess_board.js` is in the **same folder** as the `.amxd`.
4. In Live, add a **Max Audio Effect** or **Max Instrument** track and drag in the `.amxd`.

For standalone testing (no Live), swap `plugout~` for `ezdac~` to hear output directly from Max.

---

## Extension Ideas

| Idea | How |
|------|-----|
| Column-based panning | `unpack i i i i` on route output → `expr ($i3/3.5)-1.0` → `pan2~ inlet 1` |
| Row-based pitch | Route `torow` (0–7) → `expr pow(2.0, ($i1-3.5)/3.5)` → groove~ speed inlet |
| Capture events | Detect when a move lands on a non-empty cell in `chess_board.js` and fire a separate outlet |
| Quantised triggers | Replace `delay 125` with a `transport`-derived calculation for true BPM sync |
| Polyphony | Wrap each groove~ in a `poly~` voice for overlapping hits of the same piece type |
| Reverse Bishop | Use `play~` with reversed start/end ms positions instead of slowed `groove~` |
| Visual feedback | Add a `matrixctrl` side-panel showing move history encoded as row/column intensity |

---

## Object Quick Reference

| Max Object | Inlets | What It Does Here |
|------------|--------|-------------------|
| `jsui` | 1 (messages) | Runs `chess_board.js`; renders board; emits movement events |
| `route 1…6` | 1 | Dispatches by first list element (piece type) to 6 outlets |
| `t 1` | 1 | Converts any message to integer 1 |
| `delay 125` | 1 | Delays the Knight's trigger by 125 ms |
| `buffer~ name` | 1 | Holds PCM audio in RAM; name shared with `groove~` |
| `groove~ name loop` | 3 | Plays back a buffer; inlet 0 = start/stop, inlet 1 = speed |
| `+~` | 2 | Sums two audio signals (signal-rate addition) |
| `*~ 0.2` | 2 | Scales audio by 0.2 (−14 dB) |
| `live.gain~` | 2 | M4L fader widget; stereo in/out |
| `plugout~` | 2 | Routes audio to the Live track output |
| `live.drop` | 1 | Accepts dragged audio files; outputs file path |
| `prepend read` | 1 | Prepends the word `read` so buffer~ can load the file |
| `transport` | 1 | Queries Live transport: BPM, beat position, run state |
| `live.thisdevice` | 0 | M4L init hook; outlet 0 = init bang, outlet 1 = free bang |
| `loadbang` | 0 | Fires a bang when the patch loads (standalone fallback) |
