# Pitchy — Implementation Plan

Last updated: 2026-12-03

## Concept
Train absolute pitch associations and master staff notation fluently — three simultaneous skills:
- Hear → Name (absolute pitch)
- See → Name (staff fluency)
- Hear ↔ See (bridge connection)

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | Vanilla HTML/CSS/JS (PWA) | Runs on any device, no build tools |
| Notation | abcjs-basic v6.4.3 (SVG) | ABC notation → SVG rendering, grand staff support |
| Piano | SVG `<rect>` keyboard | Scalable, clean, 88 keys (A0–C8) |
| Audio | Web Audio API (harmonic stack) | 4-layer oscillator: fundamental + octave + fifth + detuned unison |
| Loudness | ISO 226:2003 compensation | Per-note gain correction for equal perceived loudness |
| State | localStorage | Persists progress, streak, settings |
| Serve | `python3 -m http.server 8080` | Local dev, iPhone testing via WiFi |

## Project Structure

```
Pitchy/
├── index.html            # Main SPA — all pages, inline logic
├── plan.md               # This file
├── css/
│   └── style.css         # Dark theme, responsive, abcjs + piano + button styles
└── js/
    ├── abcjs-basic-min.js   # v6.4.3 (ABC → SVG)
    ├── abcjs-min.js         # Full build (unused, kept for reference)
    ├── audio.js             # Module: playNote(), noteColorMap, notePersonality (legacy)
    ├── staff.js             # Module: Canvas staff drawing (legacy, replaced by abcjs)
    └── app.js               # Module: SPA hash routing, localStorage persistence
```

## Module Navigation

Bottom Navigation Bar: 🏠 Home | 🎼 Staff | 🎹 Keys | 🎧 Pitch | 🎮 Games | 📈 Progress

All pages inside a single `index.html` `<section>` stack, shown/hidden via hash routing.

---

## Block Status

### Block 1 — Staff Trainer + Answer System ✅ COMPLETE

| Feature | Status |
|---|---|
| Grand staff via abcjs (`%%score {V1 \| V2}`) | ✅ |
| Treble / Bass / Grand clef buttons | ✅ |
| Smart note split (distance from C4 >4 steps → natural staff) | ✅ |
| Full 88-key SVG piano (A0–C8, 52W + 36B) | ✅ |
| Staff / Keys / Ear-only toggle system (independent toggles) | ✅ |
| Speaker toggle (🔊/🔇) | ✅ |
| Replay button (▶) | ✅ |
| 4-layer harmonic oscillator (sin+tri+sin+detune) | ✅ |
| ISO 226:2003 loudness compensation | ✅ |
| Piano-like envelope (4ms attack, 120ms decay, 850ms sustain) | ✅ |
| Fixed-height notation container (260px, anti-jump wrapper) | ✅ |
| Octave→ABC mapping (C4=UPPER, C5=lower, C6=c', etc.) | ✅ |
| No-repeat consecutive notes | ✅ |
| SPA routing (app.js) + localStorage | ✅ |
| Dark theme, responsive mobile→desktop | ✅ |
| Mobile audio wake (touchstart + resume Promise) | ✅ |
| ABC naming buttons (C D E F G A B) | ✅ |
| Solfege naming buttons (Do Re Mi Fa Sol La Ti) | ✅ |
| System toggle (ABC ↔ Solfege) in bottom answer bar | ✅ |
| Keyboard input — CDEFGAB for ABC, DRMFSLT for Solfege | ✅ |
| First-letter underline hint on Solfege buttons | ✅ |
| Correct feedback: green flash + "✅ Correct, the note is F!" | ✅ |
| Wrong feedback: red shake + "❌ G is wrong. Try again." | ✅ |
| Score display (e.g. 3/5) | ✅ |
| Auto-advance after correct answer (600ms) | ✅ |
| Answer bar at bottom (thumb-friendly on mobile) | ✅ |
| Answer-lock during animation (prevent double-tap) | ✅ |
| Piano click answering (tap keys on staff page) | ✅ |

**Answer bar layout:**
```
[ABC] [C] [D] [E] [F] [G] [A] [B]   3/5   ✅ Correct, the note is F!
```

### Block 2 — Piano Key Trainer ✅ COMPLETE

Separate page (`#pianokey`, 🎹 Keys in nav). Show notation, answer by tapping piano keys. Three practice modes:

| Feature | Status |
|---|---|
| Grand staff notation (always, no clef selector) | ✅ |
| Full 88-key SVG piano (A0–C8) | ✅ |
| Speaker toggle (🔊/🔇) | ✅ |
| Replay button (▶) | ✅ |
| **Normal mode** — white keys only (C–B) | ✅ |
| **Accidental mode (#)** — black keys only, random ♯/♭ | ✅ |
| **Key Sig mode** — random major key (≠C), scale notes, key signature rendered by abcjs, no individual accidentals | ✅ |
| Piano click answering — tap key to submit | ✅ |
| Correct feedback: green key flash + "✅ Correct, the note is F#!" | ✅ |
| Wrong feedback: red key flash + "❌ C is wrong. Try again." | ✅ |
| Score display (e.g. 3/5), resets on mode switch | ✅ |
| Auto-advance after correct answer (800ms) | ✅ |
| Sound replay on correct answer (confirmation) | ✅ |
| Sound replay on wrong answer (reinforcement) | ✅ |
| **Color toggle (🎨)** — rainbow octave-group colors on keyboard + notation | ✅ |
| Color reference chord bar (C1–C7, 7 rainbow colors) | ✅ |
| Piano octave groups: C1–B1=red, C2–B2=orange, …, C7–B7=violet | ✅ |
| Answer lock during animation | ✅ |
| Back button → Home | ✅ |

**Controls bar:**
```
[🔊] [▶] [🎨]  Mode: [Normal] [#] [Key Sig]
```

### Block 3 — Games 🔲 PENDING

| Game | Description |
|---|---|
| Note Invaders | Notes fall from top — answer before they hit bottom |
| Speed Challenge | 60 seconds, as many as possible |
| Flash Cards | Note appears briefly then disappears — answer from memory |

### Block 4 — PWA 🔲 PENDING

- manifest.json + service worker
- Offline cache
- iPhone "Add to Home Screen"

---

## Maybe Future

Items deferred — revisit after core blocks are complete.

| Item | Description |
|---|---|
| Score & Difficulty | Per-note tracking, weighted selection, session goals, localStorage persistence |
| Pitch Trainer page | Dedicated hear→name page (currently handled by ear-only toggle mode) |
| Sharps/flats in answer buttons | Extend Staff Trainer buttons beyond natural notes |

---

## Build Order

| Phase | Block | Content |
|---|---|---|
| ✅ 1 | Staff + Answers | abcjs staff, SVG piano, audio, answer system, toggles |
| ✅ 2 | Piano Key Trainer | Notation + piano answering, normal/accidental/key sig modes, rainbow colors |
| 🔲 3 | Games | Note Invaders, Speed Challenge, Flash Cards |
| 🔲 4 | PWA | Manifest, service worker, offline |

---

## Octave Group Color Map (Piano Key Trainer)

Used when `[🎨]` color toggle is ON. Rainbow from low to high:

| Group | Range | White Keys | Color | Hex |
|---|---|---|---|---|
| 0 | A0 B0 | 2 | Maroon | `#800000` |
| 1 | C1–B1 | 7 | Red | `#e6194b` |
| 2 | C2–B2 | 7 | Orange | `#f58231` |
| 3 | C3–B3 | 7 | Yellow | `#ffe119` |
| 4 | C4–B4 | 7 | Green | `#3cb44b` |
| 5 | C5–B5 | 7 | Blue | `#0082c8` |
| 6 | C6–B6 | 7 | Indigo | `#4b0082` |
| 7 | C7–B7 | 7 | Violet | `#911eb4` |
| 8 | C8 | 1 | Pink | `#fabed4` |

Color reference chord (shown as second bar on staff when toggle ON):
- Bass: C1 C2 C3 (red, orange, yellow)
- Treble: C4 C5 C6 C7 (green, blue, indigo, violet)

Applied via CSS class `.pk-og-N` on `<rect>` elements inside `.pk-colors` SVG.
Notehead colors applied via JS `setAttribute('fill', …)` after abcjs rendering.

---

## InstPiano — instrument reference map (`instpiano/`)

Separate self-contained sub-page (like `scale/`), reached from the home card
"🎹 Piano Intro" (violet — the `Key Signatures` card next to it is also a
surface-coloured panel, and two identical cards read as one block). Not a
trainer: a reference that maps **all 88 keys** to the grand staff so any key
can be found by eye.

| Feature | Status |
|---|---|
| 88 keys A0–C8, 52 white + 36 black, whole range in one frame | ✅ |
| One white key = one staff step, so every note sits on its own line/space | ✅ |
| Ledger lines generated automatically outside both staves | ✅ |
| Note name printed under every notehead (A0, B0, C1 … C8) | ✅ |
| Grand-staff brace + treble/bass clefs sized from measured glyph ink | ✅ |
| Wider gap between the two systems (extra air inserted at B3 → C4) | ✅ |
| Octave-block colours (C–B) with 🎨 toggle, colour on by default | ✅ |
| Slur over each octave block in that block's colour | ✅ |
| Click/tap a key **or** a note → selects, highlights and plays | ✅ |
| Readout: name, enharmonic, Hz, MIDI, position within the staves | ✅ |
| Deep links `#C4`, `#F#5`, `#A0`; URL follows the selection | ✅ |
| Colour state persisted in `localStorage` (`instpiano.paint.v1`) | ✅ |
| Fluid layout: whole range visible ≥ ~830 px, scroll below that | ✅ |
| "Facts About Piano" notes below the keyboard (9 bullets, left-aligned) | ✅ |
| Piano-stretch tuning: A0 −27¢ … C4 0 … C8 +42¢, readout shows both numbers | ✅ |
| Struck-string voice: up to 10 inharmonic partials, decay shortening with pitch | ✅ |
| Audio unlocks on the first tap (silent buffer), resume() awaited before scheduling | ✅ |

**Geometry:** pitch axis is diatonic — white key index = staff step. A0 = 0 … C8 = 51,
line steps are odd numbers. 1 step = 8 units, staff line spacing = 16, and 26 units of
extra air are inserted from C4 upward so the two systems read as separate staves.

**Octave colours** (shared look with the Piano Key trainer, except group 6):

| Group | Range | Hex |
|---|---|---|
| 0 | A0–B0 | `#800000` |
| 1 | C1–B1 | `#e6194b` |
| 2 | C2–B2 | `#f58231` |
| 3 | C3–B3 | `#ffe119` |
| 4 | C4–B4 | `#3cb44b` |
| 5 | C5–B5 | `#0082c8` |
| 6 | C6–B6 | `#00a8a8` (teal — indigo was too pale next to the key dividers) |
| 7 | C7–B7 | `#911eb4` |
| 8 | C8 | `#fabed4` |

**Sound.** Each key speaks the pitch a tuner would put on a real string, not raw
equal temperament: `centsOf(m) = 2.6 · L·|L|` with `L = log2(f / 261.626)`, which is
−27 ¢ at A0, 0 at C4 and +42 ¢ at C8 (A7 +37, B7 +40). The voice is a struck string
rather than three stacked sines: up to 10 partials (10 below 400 Hz, 6 below
1.2 kHz, else 4), amplitude `k^-1.45`, partials `k ≥ 2` nudged inharmonic by
`√(1 + 0.0004 k²)` — **the fundamental is deliberately left exact**, folding that
factor into `k = 1` would shift every key a fraction of a cent and undo the tuning —
upper partials dying faster than the fundamental (`decay · k^-0.6`) and the whole
note shorter as pitch rises (`max(0.32, 1.5 · (261.63/f)^0.3)` s; C8 rings ~0.4 s).
The readout prints the sounded Hz beside the equal-temperament value so the page
never claims a number it is not playing. Audio unlocks with a one-sample silent
buffer on the first touch anywhere, and `play()` schedules only after `resume()`
resolves: Safari/iOS silently drop notes scheduled into a suspended context, which
is why an earlier build "could not play" there.

Deliberately dependency-free: no abcjs, no build step — one `index.html` that draws
its own staff in SVG and its keyboard in HTML, both driven by the same geometry.

---

## Notes
- All logic inline in `<script>` tag inside index.html — no build step
- `audio.js` and `staff.js` are legacy modules; inline code supersedes them
- abcjs-basic handles all notation rendering; `x` spacer for centering
- SVG piano primed for click handlers (each `<rect>` has `data-note`)
- Server: `cd Pitchy && python3 -m http.server 8080`
- iPhone: `http://<mac-ip>:8080`
- Debug elements (`#staff-question`, `#abc-text`) hidden via CSS, kept in DOM
