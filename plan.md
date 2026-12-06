# Pitchy — Implementation Plan

Last updated: 2026-12-04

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
├── assets/
├── css/
│   └── style.css         # Dark theme, responsive, abcjs + piano + button styles
├── scale/                # Sub-page: key-signature chart
├── instpiano/            # Sub-page: 88 keys on the grand staff
├── instsax/              # Sub-page: saxophone reference
│   └── img/              # four instrument photographs (CC BY-SA 4.0)
├── icons/                # one icon per page: 🎵 home · 🎼 keys · 🎹 piano · 🎷 sax
│                         # each rendered to 16/32/512 + an apple-touch 180 tile
└── js/
    ├── abcjs-basic-min.js   # v6.4.3 (ABC → SVG) — THE ONLY COPY, shared by every page
    ├── audio.js             # Module: playNote(), noteColorMap, notePersonality (legacy)
    ├── staff.js             # Module: Canvas staff drawing (legacy, replaced by abcjs)
    └── app.js               # Module: SPA hash routing, localStorage persistence
```

**One vendored library, one location.** Every page that engraves loads
`js/abcjs-basic-min.js` — the home page as `js/…`, sub-pages as `../js/…`. Relative paths
only: the site publishes as a GitHub *project* page under `/pitchy/`, so a root-absolute
`/js/…` would resolve above the site and 404. Never copy the library into an app folder —
three byte-identical copies had accumulated (home, `scale/`, `instsax/`) and the next version
bump would have upgraded one and silently left two behind. The cost is that app folders are
not standalone: they depend on the parent, which is correct because the repo publishes as a
single site. Page-specific assets stay in their page folder (`instsax/img/`). Icons live in `icons/` with
`favicon.ico` at the root, linked explicitly from every page: a GitHub project page serves from
`/pitchy/`, so the browser's automatic `/favicon.ico` probe looks above the site and finds nothing.

**One icon per page, never one icon for the site.** A shared icon makes every tab identical, which
is exactly what tab icons exist to prevent — a sax on the piano page is a bug the user will report.
Name the files per page (`icon-piano-32.png`, `apple-touch-piano.png`) so the `<link>` says which
page it belongs to. Two glyphs needed tinting: 🎼 and 🎵 are drawn in near-black and disappear on a
dark tab bar, so they are recoloured (gold `#e8b64c` and the site's blue `#4488ff`) by writing the
tint into the RGB channels and keeping the alpha, which reads on both light and dark tabs.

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
| "Famous Piano Concertos" — 12 works, one sentence each (composer · work · year) | ✅ |
| "Famous Piano Composers" — 12, chronological by birth, solo-piano output only | ✅ |
| "Famous Piano Players" — 17, chronological by birth | ✅ |
| "Famous Piano Competitions" — 10 competitions with city, founding year and cycle | ✅ |
| "Piano Makers" — 10 houses with country, founding year and what each is known for | ✅ |
| Piano-stretch tuning: A0 −27¢ … C4 0 … C8 +42¢, readout shows both numbers | ✅ |
| Struck-string voice: up to 10 inharmonic partials, decay shortening with pitch | ✅ |
| Audio unlocks on the first tap (silent buffer), resume() awaited before scheduling | ✅ |

**Prose sections below the keyboard** are plain `<section class="facts">` panels with a one-line
lead, so a later edit is text only — no data array, no renderer. The dates and founder names are
checkable facts (Chopin 1927/5 yr, Leeds 1963/3 yr, Rubinstein 1974/3 yr, Petrof 1864, Steingraeber
1820 …); the *character* half of each line ("dark, singing, rich in bass") is judgement, and the
headings say "famous" rather than "best" for that reason. Queen Elisabeth needed the most care: the
competition is from 1937 but the piano category from 1938, and the piano only returns **every four
years** because the disciplines rotate — a bare "since 1937" reads as a piano competition a decade
too early. Keep the superlative out of the copy and let the prizes name the pianists.

**Order is the sorting key, so assert it.** The composers and players panels say "chronological
by birth" in the lead, which makes the order a claim a reader can check: parse the first four-digit
year out of every `<li>` and diff it against `sorted()`. Birth years, not death years — Clara
Schumann (1819) belongs before Busoni (1866) even though she outlived him, and Arrau precedes
Horowitz because he was born eight months earlier in the same year.

**"Predominantly solo piano" is a filter, not a compliment.** Liszt, Rachmaninoff, Debussy and
Bartók are the greatest piano composers and none of them belong in the composers panel — they
wrote symphonies, operas and songs, so the instrument is one corner of their output rather than the
whole of it. The lead says so explicitly, which is what keeps Skrjabin (three symphonies, but ten
sonatas and hundreds of preludes) in and Liszt out.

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

## InstString — string instruments (`inststring/`) — BUILT

**Status:** built 2026-12-06. Home card **🎻 String Intro**, between Piano Intro and Sax Intro
(menu grid switched from `auto-fit` to three fixed columns so the six cards stay 3 × 2 instead of
5 + 1).

One chart, four instruments, and one honest question: *where does this note sit, and on which
string?* Violin (treble), viola (alto C), cello (bass), double bass (bass), stacked top to bottom,
sharing a single horizontal axis.

| Feature | Status |
|---|---|
| Four staves, one shared pitch axis — C4 is the same column on every staff | ✅ |
| Clefs treble / alto / bass, seated from pixel-measured ink, verified to 0.05 space | ✅ |
| Column per staff step (7 letters), so every note falls on a line or space | ✅ |
| 102 notes: violin 27 · viola 24 · cello 27 · bass 24 | ✅ |
| Ledger lines stacked in the note's own column outside the staff | ✅ |
| One slur per string run, in the instrument's colour | ✅ |
| String letter under each run's first note (G · D · A · E) | ✅ |
| Faint vertical guide at every C, labelled C2–C7, to make the alignment visible | ✅ |
| Click a note to hear it: two detuned saws + lowpass + peak, bow noise, late vibrato | ✅ |
| Readout: name, instrument, string, steps below/above the staff, Hz, written MIDI | ✅ |
| Double bass written E2–G5, sounding an octave lower (41 Hz at the low E) | ✅ |
| `8` under the bass clef, legend note, and written/sounding names in the readout | ✅ |
| Eight prose panels, chronological and asserted: violin/viola/cello concertos, violin composers, violin players, cello players, competitions, makers | ✅ |

**The alignment rule.** `x = GUT + (diatonic − dMin) × COLW`, where `diatonic = octave × 7 +
letter`. Every staff uses the same `xOf()`, so alignment is a property of the code rather than of
the layout: assert it by comparing the `cx` of C4 on all four staves (374 in the built page).

**Clef seating.** SVG positions text by baseline, and the glyph's ink box is nowhere near the font
box, so a canvas `measureText` route was tried first and was wrong by nearly a whole space — the
canvas resolved a different fallback face than the SVG did. What works: measure the rendered page
in pixels, per glyph, then store the anchor as a constant — treble 0.319 (spiral counter), alto
0.326 (ink centre), bass 0.449 (the two dots), each in units of the font size above the baseline.
Re-measured after the change: −0.04, −0.05 and −0.01 of a line space.

**Double bass is transposing.** Its written range is E2–G5 and it *sounds* an octave lower, so the
low open string is 41 Hz, not 21. Writing E1 as a bass note is the easy mistake: the notation sits
an octave low and the audio lands below hearing.

On a written-pitch axis a transposing instrument reads *inverted*: the bass's written E2 sits two
steps above the cello's written C2 while it sounds a fifth below it, so the lowest instrument
looks like the highest. The user spotted exactly that. Fixed by marking, not by re-plotting —
a small `8` under the bass clef (the standard transposing-staff sign), "(it sounds an octave
lower than it reads)" in the legend, and a readout that names both pitches: "41 Hz · written
**E2**, sounding **E1**". Re-plotting the bass an octave lower would make the axis descend
correctly but would stop the staff showing what a bassist actually reads.

Sounding name must shift by **7 diatonic steps** per octave, not 12 — `d` is a staff step, not a
MIDI number. Shifting it by −12 lands on G0 for E2.

**Prose order is a claim.** Concertos, composers, players and makers are all in birth/composition
order and say so; assert by parsing the first four-digit year out of every `<li>` and diffing
against `sorted()`. Composers is filtered to output built around the violin, which keeps Corelli,
Vivaldi, Locatelli, Viotti, Paganini, Vieuxtemps, Wieniawski, Sarasate, Ysaÿe and Kreisler in and
Keeps Bach, Mozart and Beethoven out. Four names appear in both composers and players — Paganini,
Sarasate, Ysaÿe, Kreisler were performers first — and the players lead says so rather than leaving
the reader to spot the repeat.

## InstSax — instrument page (`instsax/`) — PLANNED

**Status:** design frozen 2026-12-04, reviewed. The fingering table is drafted in step 1 and
pasted into this section then; the plan carries its format, not unverified rows.
Home card **🎷 Sax Intro**, beside Piano Intro.

A second reference page in the InstPiano mould: pick one saxophone, and everything below
describes that instrument — written and concert range, fingering chart, what key to read when
the band calls one, which reed to buy, what the thing is made of.

### Scope

**IN:** Soprano, Alto, Tenor, Baritone, in **four sections** — (1) range + fingering chart,
(2) transposition, (3) reeds, (4) basics. Written + concert range on the clef(s) each needs ·
fingering chart for the written range · 12-major transposition chart · reed strength table ·
four short basics blocks (history, anatomy and materials, care, the four types) · click-to-hear.
**OUT:** altissimo above written F♯6 · C melody, sopranino, sopranissimo · separate diagrams
for alternate fingerings · reed brands · audio samples of a real instrument · part-writing
exercises · all-four comparison views.

### Decisions taken in the grill

1. **One instrument at a time.** Selector (Soprano / Alto / Tenor / Baritone) at the top;
   no side-by-side range comparison anywhere.
2. **Selector = four cards, name + transposing key on the left, a photograph of the horn on the
   right** (revised by the user twice, 2026-12-04). Each card reads `Alto` / `E♭ (−9)`, the number
   being **semitones below written pitch** (B♭ −2, E♭ −9, B♭ −14, E♭ −21). The instrument art is
   **real photographs, not drawings** — hand-drawn SVG silhouettes were rejected as "wrong", and
   rightly: a schematic tube cannot pass as a saxophone beside a player who owns one.
   - Files: `instsax/img/{soprano,alto,tenor,baritone}.png`, transparent, 300 px tall, ~40 KB each.
     This is the one place the page is not a single file; the folder ships with it.
   - Sources (Wikimedia Commons, all **CC BY-SA 4.0**): Yamaha YSS-875EX soprano and YTS-62 tenor
     (Yamaha Corporation), Selmer Serie III alto (muzyczny.pl), Amati baritone (Amati Kraslice).
     The page carries a credit line with links at the foot — the licence requires it, so a future
     edit must not drop it.
   - Cutting: flood-fill the near-white background from the border (keeps specular highlights
     inside the horn), feather the alpha, trim to content, resize. No halo on the dark cards.
   - Display heights 88 / 92 / 100 / 116 px keep a size progression while staying legible; equal
     heights would show a soprano the size of a baritone.
   - No word-form interval on the card — the readout under the selector names it ("transposes down
     a major 6th (−9 semitones)").

3. **Range is the written staff only** (revised by the user 2026-12-04). Every note of the
   range is drawn left to right — not just the endpoints — with a **Natural / Chromatic**
   switch: naturals only, or every semitone. The earlier concert staff (treble for soprano,
   grand staff for the rest) was built and then **removed at the user's request**; concert
   pitch now appears only in the transposition section and each chart row's readout.
4. **Fingering = two rows, one column per pitch class** (revised by the user 2026-12-04; the
   labelled 33-row stack is gone). The grid is the range laid left to right with the two
   complete octaves **stacked**: octave 4 on top, octave 5 below it, so **C4 sits over C5**, D4
   over D5, and a column is one pitch class. Notes below C4 (B3, and the baritone's A3) hang to
   the left of the block; notes above B5 (C6…F♯6) continue to the right of it on the second row.
   That is the range's own shape, so nothing is invented and nothing is dropped.
   - The diagram per cell is the same key layout as before — octave/thumb, palm keys, 1-2-3 left,
     1-2-3 right, side keys, pinky row — drawn **without key labels**, because a 42 px cell in
     chromatic mode (21 columns) cannot hold text. Filled = pressed, hollow = open, binary.
     The user chose this over keeping a labelled duplicate: one screen beats per-key text.
   - Cell count must equal the range's note count (19/33, 20/34 on baritone), and C4/C5 must
     report the same `grid-column-start` in every sax/mode — assert both, not the picture.
   - Column width `minmax(40px, 1fr)`: chromatic 21 columns fill a 924 px grid at 1100 px wide;
     narrower screens scroll the grid horizontally rather than wrapping, because wrapping breaks
     the column alignment that is the whole point.
   - Note names keep the octave hues from the range staff (even blue, odd rust); clicking a cell
     plays its concert pitch.
   - **Play scale** in the section header walks every note in the current chart, low to high, at
     concert pitch. Notes are scheduled on the AudioContext clock 0.42 s apart while timers move
     the `.playing` highlight, so sound and highlight cannot drift; a second click stops it.
     `renderFingering()` stops it first, because switching horn or mode rebuilds the grid and
     would otherwise leave timers pointing at cells that no longer exist. `resume()` is raced
     against a 300 ms timeout — blocked autoplay leaves that promise pending forever, and awaiting
     it silently killed the whole run.
5. **Transposition is 12 major keys** — concert → B♭ (+2♯) and E♭ (+3♯). The **key-signature
   matrix is the only table shown**: an earlier text table (concert key, accidental counts, both
   written keys) was removed once the matrix could say the same thing in notation. Columns run
   **root by root, C upward** (C, D♭, D, E♭, E, F, F♯, G, A♭, A, B♭, B), not in circle-of-fifths
   order; the fifths value drives the arithmetic only, so re-sorting the list changes the reading
   order and nothing else. Accidental counts live on in the golden table below, which is the spec
   the code is checked against rather than something the reader sees.
   The matrix: three rows (concert, E♭ sax reads, B♭ sax reads) by
   **thirteen** columns — the twelve keys plus a closing C (C/A/D), because the keys are a circle
   and the table should show it closing C → C; the repeat is separated by a hairline so it reads
   as the loop, not a thirteenth key. Every cell is a signature on a staff plus its key name, so
   a column is one piece of music and a row is one instrument.
   - **Engraved with abcjs, not hand-drawn.** A first pass drew the clef as Georgia's `𝄞` and the
     accidentals as text `♯`/`♭` inside a fixed viewBox; the user spotted the wrong proportions
     immediately ("the one in Key Signature looks much better"). The Key Signature page engraves
     with `abcjs-basic-min.js`, so `instsax/` carries its own copy of that file and each cell is
     `ABCJS.renderAbc` of `X:1 / M:none / L:1/4 / K:<key> / V:1 clef=treble / x4` — the silent bar
     gives the staff its width, the key supplies clef and accidentals.
   - **Padding under the staff** (`paddingbottom: 5`). abcjs ends the SVG at the bottom staff
     line, but the clef's tail hangs below it — measured at y 64.8 against a 64.6 box, so every
     clef lost its last scrap. The padding makes the box taller than the glyph.
   - **One staffwidth for all twelve** (118). abcjs widens a staff that needs more room — a
     seven-sharp key came out ~114 wide against ~88 for C — and stretching each SVG to 100% then
     gave the cells four different heights. Fixed width ⇒ one geometry ⇒ one height.
   - The table is fluid (`width:100%`) with a 720 px floor under 760 px, so desktop shows all
     twelve columns and a phone scrolls them.
   Including the respell convention:
   **a written signature beyond 7♯ is spelled as its enharmonic flat key** (8♯ → 4♭, 9♯ → 3♭),
   which is what three cells need. The selected instrument's family column is emphasised.
6. **Reeds: five rows** (2 / 2.5 / 3 / 3.5 / 4), one line each, brand-agnostic (a Vandoren 3
   is not a Rico 3), plus a one-line **size note for the selected instrument** — soprano, alto,
   tenor and baritone reeds are four different products and none is interchangeable with
   another, so the section does answer "which reed" for the sax on screen.
7. **Basics: four short blocks** — history, anatomy and materials (brass body, pads, neck
   cork), care, how the four types differ.

### Deferred — confirm later (2026-12-04, user's call)

The user deferred the fingering spot-check: *"you just choose the most common one for our program, and
mark these questions. we will deal with them later."* Each is decided the way the sources and normal
practice point, and recorded here so the decision can be revisited without archaeology.

1. **C♯4 carries the low C key** — kept as both published charts give it (all six + low C♯ + low C).
   If a chart you trust omits low C there, this row changes.
2. **F♯4 / F♯5 fill the F♯ key, not the E pearl** — the finger lands on the F♯ key; filling `r2`
   would sound F natural.
3. **F♯6 needs the high F♯ key, which not every sax has** — the row always renders, and the copy says
   student and older horns stop at F.
4. **Baritone always renders the low A** — with "needs the low-A key fitted" in its readout.
5. **Pinky hands** (left: low B♭, low B, low C♯; right: low C, low E♭) are unopposed across both
   sources. Same later pass.

### Data model

**Pitch arithmetic.** The transposition is a *drop*, so it is added as a negative:
`concert = written + delta` with delta = −2 / −9 / −14 / −21. Writing it as
"written − interval" with a negative interval silently moves every endpoint a whole step.

| Sax | Transposes | Delta | Written | Concert | Concert clef |
|---|---|---|---|---|---|
| Soprano | B♭, down M2 | −2 | B♭3 (58) – F♯6 (90) | A♭3 (56) – E6 (88) | treble |
| Alto | E♭, down M6 | −9 | B♭3 (58) – F♯6 (90) | D♭3 (49) – A5 (81) | grand |
| Tenor | B♭, down M9 | −14 | B♭3 (58) – F♯6 (90) | A♭2 (44) – E5 (76) | grand |
| Baritone | E♭, down M13 | −21 | B♭3 (58) – F♯6 (90); low A3 (57) if fitted | D♭2 (37) – A4 (69); **C2 (36) – A4 (69) with low A** | grand |

Written range is **33 chromatic notes** (58…90). The baritone's low A is one extra row and one
extra key. **Decision: baritone always renders with the low A** (34 rows) and its readout says
"A3 needs the low-A key fitted"; the range note gives D♭2 (37) as the start on instruments
without it. One rendering state, one stated assumption — not a silent choice between endpoints.

**Key inventory — draft, reconciled against a published written-pitch chart in step 1.** Which
hand owns a key is part of the drawing and must match the instrument, so it is verified rather
than assumed:

- left thumb: `oct`, and `lowA` (baritone only)
- left hand: `l1`, `l2`, `l3` · side circles `bis` (beside l1/l2), `sC` (beside l1),
  `sF` (front F, above l1)
- left pinky: `g#`, `lowBb`, `lowB`, `lowC#`
- right hand: `r1`, `r2`, `r3` · side circles `sBb` (beside r1), `sE`, `sF#` (beside r2), and
  `hiF#` — the **high F♯ key**, a separate key from `sF#`, needed only by written F♯6
- right pinky: `lowC`, `lowEb`
- left palm: `pEb`, `pD`, `pF`

**24 drawn keys.** `bis`, `sC` and `sF` are **alternate fingerings** and appear in no row: they
live in `ALTERNATES = { bis, sC, sF }` so the "every drawn id is used" check exempts them
instead of forcing a wrong primary fingering to justify the drawing. The other 21 ids are the
primary inventory, and every one of them is used by at least one of the 34 rows.

One consequence worth naming: written **F♯4 and F♯5** mark `sF#`, not `r2`. Both sources say
"middle finger", but that finger lands on the F♯ key, not on the E pearl — a drawing that filled
`r2` would be wrong. And **`hiF#` is not on every sax**: student and older horns stop at F, so
written F♯6 has to be played as an overblown note on those; the range note says so.

**Fingering table.** Keyed by MIDI number (integer keys sort ascending, so baritone's 57 comes
first), 34 rows — 57 plus 58…90 — with the renderer *filtering* 57 unless baritone is selected:

```js
// Pinned 2026-12-04. Sources: Woodwind Fingering Guide basic chart (first + second
// octave) and the First 5 Notes alto chart, transcribed by parser and diffed note for
// note: 32 shared notes, 0 disagreements. F#6 from three further charts, since wfg
// publishes that note only as an alternate.
const FINGERING = {
   57: { name: 'A3', keys: ['l1', 'l2', 'l3', 'lowA', 'lowC', 'r1', 'r2', 'r3'] },
   58: { name: 'B♭3', keys: ['l1', 'l2', 'l3', 'lowBb', 'lowC', 'r1', 'r2', 'r3'] },
   59: { name: 'B3', keys: ['l1', 'l2', 'l3', 'lowB', 'lowC', 'r1', 'r2', 'r3'] },
   60: { name: 'C4', keys: ['l1', 'l2', 'l3', 'lowC', 'r1', 'r2', 'r3'] },
   61: { name: 'C♯4', keys: ['l1', 'l2', 'l3', 'lowC', 'lowC#', 'r1', 'r2', 'r3'] },
   62: { name: 'D4', keys: ['l1', 'l2', 'l3', 'r1', 'r2', 'r3'] },
   63: { name: 'E♭4', keys: ['l1', 'l2', 'l3', 'lowEb', 'r1', 'r2', 'r3'] },
   64: { name: 'E4', keys: ['l1', 'l2', 'l3', 'r1', 'r2'] },
   65: { name: 'F4', keys: ['l1', 'l2', 'l3', 'r1'] },
   66: { name: 'F♯4', keys: ['l1', 'l2', 'l3', 'sF#'] },
   67: { name: 'G4', keys: ['l1', 'l2', 'l3'] },
   68: { name: 'G♯4', keys: ['g#', 'l1', 'l2', 'l3'] },
   69: { name: 'A4', keys: ['l1', 'l2'] },
   70: { name: 'B♭4', keys: ['l1', 'l2', 'sBb'] },
   71: { name: 'B4', keys: ['l1'] },
   72: { name: 'C5', keys: ['l2'] },
   73: { name: 'C♯5', keys: [] },
   74: { name: 'D5', keys: ['l1', 'l2', 'l3', 'oct', 'r1', 'r2', 'r3'] },
   75: { name: 'E♭5', keys: ['l1', 'l2', 'l3', 'lowEb', 'oct', 'r1', 'r2', 'r3'] },
   76: { name: 'E5', keys: ['l1', 'l2', 'l3', 'oct', 'r1', 'r2'] },
   77: { name: 'F5', keys: ['l1', 'l2', 'l3', 'oct', 'r1'] },
   78: { name: 'F♯5', keys: ['l1', 'l2', 'l3', 'oct', 'sF#'] },
   79: { name: 'G5', keys: ['l1', 'l2', 'l3', 'oct'] },
   80: { name: 'G♯5', keys: ['g#', 'l1', 'l2', 'l3', 'oct'] },
   81: { name: 'A5', keys: ['l1', 'l2', 'oct'] },
   82: { name: 'B♭5', keys: ['l1', 'l2', 'oct', 'sBb'] },
   83: { name: 'B5', keys: ['l1', 'oct'] },
   84: { name: 'C6', keys: ['l2', 'oct'] },
   85: { name: 'C♯6', keys: ['oct'] },
   86: { name: 'D6', keys: ['oct', 'pD'] },
   87: { name: 'E♭6', keys: ['oct', 'pD', 'pEb'] },
   88: { name: 'E6', keys: ['oct', 'pD', 'pEb', 'sE'] },
   89: { name: 'F6', keys: ['oct', 'pD', 'pEb', 'pF', 'sE'] },
   90: { name: 'F♯6', keys: ['hiF#', 'oct', 'pD', 'pEb', 'pF', 'sE'] },
};
```

Step 1 drafts all 34 rows from a published chart, the user spot-checks a set of them, and the
table is pasted into this section as the pinned reference. No row is written from memory here.

**Sax Makers — ten houses, in order of founding**, as a plain `<ul class="makers">` inside the page's own
card idiom (the `.facts` panel from InstPiano/InstString would import a second panel style for one block). 1846
Adolphe Sax · 1875 Rampone & Cazzani · 1876 C. G. Conn · 1885 Selmer · 1887 Yamaha · 1893 King · 1893
Yanagisawa · 1894 Buescher · 1905 Martin · 1925 Keilwerth.

Dates are the ones the sources give, not the round ones: Selmer's firm is 1885 but its first saxophone is
1921–22 and the Adolphe Sax workshops came in 1929; Yanagisawa is 1893 as a repair shop with the first
saxophone in 1951; King is 1893 per the National Saxophone Museum while Conn-Selmer's own brand page says
1894; Martin is 1905 for the company although the family was in Chicago from 1865; Rampone's first saxophone
is 1875 on top of a much older flute business. Ordered and asserted by the **first four-digit year** in each
item — a `[^0-9]*(\d{4})` pattern silently dropped Adolphe Sax because "21 March 1846" starts with a
two-digit day.

**Reeds — the brand list** is content, not a spec: five cane and five synthetic lines, one model
per brand, in `REED_BRANDS` in `instsax/index.html`. Two entries are the makers' own claims
(Boston Sax Shop calls Black Label the original cut; Forestone states Black Bamboo is the most
popular in its range); the rest are what shops and players reach for, not a measured ranking, and
the heading says "what players buy" rather than "best". Strength numbers stay on their own scale —
the section repeats that a Vandoren 3 is not a Rico 3.

**Transposition — pinned golden table** (12 concert keys × 2 columns; the tests compare the
page's `writtenKey()` output against this, not against a re-derivation). `fifths` is **signed**:
negative is flats (D♭ = −5, A♭ = −4), positive is sharps; the printed notation is shown beside
it for the reader. The function returns `fifths + offset` (+2 for B♭, +3 for E♭) and, when the
result exceeds 7, subtracts 12 — which is the whole respell rule: 8 → −4 (A♭), 9 → −3 (E♭).

| Concert | B♭ sax reads | E♭ sax reads |
|---|---|---|
| C (0) | D (2♯) | A (3♯) |
| G (1♯) | A (3♯) | E (4♯) |
| D (2♯) | E (4♯) | B (5♯) |
| A (3♯) | B (5♯) | F♯ (6♯) |
| E (4♯) | F♯ (6♯) | C♯ (7♯) |
| B (5♯) | C♯ (7♯) | A♭ (4♭) ← 8♯ wraps |
| F♯ (6♯) | A♭ (4♭) ← 8♯ wraps | E♭ (3♭) ← 9♯ wraps |
| D♭ (5♭) | E♭ (3♭) | B♭ (2♭) |
| F (1♭) | G (1♯) | D (2♯) |
| B♭ (2♭) | C (0) | G (1♯) |
| E♭ (3♭) | F (1♭) | C (0) |
| A♭ (4♭) | B♭ (2♭) | F (1♭) |

C♯ and C♭ major are enharmonic duplicates of D♭ and B and are omitted; the page says so
rather than implying twelve rows are every key.

**Sound.** Two detuned sawtooths through a lowpass, short attack, ~0.9 s decay, at the
**concert** pitch of the selected sax, with the first-touch unlock and `resume()`-before-
schedule pattern that InstPiano needed for Safari/iOS. A reference beep, not an instrument —
the page says so.

**Rendering.** Hand-drawn SVG, **no abcjs**.

- *Chart mode — stacked, printed style* (user's choice): all 33 rows (34 on baritone) in one
  scrollable list, low B♭ first, F♯6 last. Each row is `written name · staff fragment · key
  column · concert name`.
- *Geometry, pinned:* the key column is **118 px wide** and stacks twelve key positions at an
  **18 px pitch** with **13 px** circles — octave, palm cluster (E♭, D, F), LH 1-2-3, a divider,
  RH 1-2-3, pinky row — i.e. ~232 px tall, which is what sets **row height 232 px** (every row
  identical, since every row carries the same diagram). Tapping a row adds a 22 px readout line
  to that row only; the list reflows in normal flow, so nothing overlaps and the sticky headers
  are unaffected.
- *Scroller:* `.chart-scroll { max-height: 72vh; overflow: auto }` — the list scrolls inside the
  page instead of making the document ~8 000 px tall.
- *Sub-headers:* sticky, generated from the rows and never typed: `written <octave> · <first
  row>–<last row>`. The end groups are partial, and the first one differs by instrument —
  "written 3 · B♭3–B3" on soprano/alto/tenor, "written 3 · A3–B3" on baritone.
- *Readout:* the tapped row expands to `B♭3 (58) → A♭2 (44) · 103.83 Hz · <pinky keys>` —
  written name and MIDI, concert name and MIDI, the frequency of the **concert** pitch, and the
  pinky keys that row's fingering actually closes. The key list is read from the row at render
  time, never typed into the copy: naming keys here would be precisely the from-memory row this
  section forbids.
- *Clef geometry (measured, not guessed):* Georgia's 𝄞 has its ink 0.74 × font-size tall and its
  spiral counter **0.233 × font-size above the baseline**, so the clef is sized at 9.6 × the staff
  space and its baseline sits at `y(G4) + 0.233 × font-size`. The per-row fragment uses the same
  rule at 6.9 × its space. Verified: spiral lands at 72.4 against the G4 line at 73.
- *Diatonic positions:* a note's step is its **letter** — E♭ on E, B♭ on B, A♭ on A — via
  `LETTER_IDX = [0,0,1,2,2,3,3,4,5,5,6,6]`. Mapping flats to the letter below (or nudging B)
  put every E♭, A♭, B♭ and every B one step off; the range staff now checks B3 one half-step
  under C4 and B3→B4 at exactly seven steps.

- *Octave colours:* notehead, accidental and name take one of two hues by **octave parity** —
  even octaves `#2f6fa8`, odd `#b0552f` — so the range's two complete octaves (C4–B4 blue,
  C5–B5 rust) stand apart and the partial octaves at either end join their own octave
  (B3 rust, C6–F6 blue). Parity, not a per-section assignment: it survives a natural/chromatic
  switch, the baritone's extra low A, and any future range change without a new mapping.
- *Range staff:* one treble staff, every note drawn as a notehead with its accidental and name
  underneath. Natural mode drops the accidentals (19 notes: B3–F6); chromatic mode draws all 33
  (34 on baritone, which starts at A3). The note count is printed beside the switch, so the mode
  is verifiable at a glance.

### Proof test

**A. In-browser probe.** The probe is `index.html` plus one appended `<script>`, written to
**`~/Documents/Hermes/myProject/Pitchy/probe/probe.html`** — outside the repo, so it can never
be published (ship check B.4 asserts `instsax/` holds nothing but `index.html`). It is served by
`python3 -m http.server 8097` from that directory and driven headless:

```
chrome --headless=new --dump-dom --virtual-time-budget=4000 \
       --window-size=<W>,1200 "http://localhost:8097/probe.html?sax=<id>&w=<W>"
```

The script sets `document.title = 'PROBE-RUNNING'` on its first line, reads `?sax=` and `?w=`,
applies the selection, measures **`innerWidth` itself**, and finishes with
`PASS sax=<id> wReq=<W> wAct=<measured>` or `FAIL sax=<id> wReq=<W> wAct=<measured> : <first
failure>`. Three properties matter: the verdict names the width it actually measured (a clamped
or ignored `--window-size` shows up as `wAct`), any title that is neither `PASS…` nor `FAIL…` —
including the sentinel left by a timeout — counts as a failure, and the whole probe body sits in
`try/catch` so an exception before the first assertion still produces `FAIL … : exception <msg>`.
The runner makes **eight invocations** (four saxes × W = 1440, 500) and requires all eight to
report `PASS` with `wAct` within ±2 of `wReq`.

1. Rows present: 33 for soprano/alto/tenor, 34 for baritone; lowest row reads B♭3 on the first
   three and **A3 on baritone** (integer keys sort ascending, so this is asserted per instrument,
   not globally); and the first sub-header's text names the first rendered row. The sub-headers
   are generated from the rows — never typed — so the baritone's "written 3 · A3–B3" falls out
   of the data rather than being a second place to keep in sync.
2. Every key id in every row exists in the drawn inventory, and every drawn id appears in at
   least one row **except** those in `ALTERNATES` (an open set — step 1 may add to it) —
   checked in both directions.
3. No two adjacent rows have identical key sets — the shape that let C♯4 pass as D4. (A strict
   subset is *normal and correct* here: D4's six fingers are a subset of C♯4's, and low B♭'s
   keys are a subset of low B's, so subsetting must not be asserted against.)
4. The twelve spot-checked rows match the pinned table key for key: A3, B♭3, B3, C4, C♯4, D4,
   G♯4, C♯5, D5, F♯5, F6, F♯6 — low register, octave-key boundary and palm-key top included.
5. The range staff draws exactly 19 naturals in natural mode and 33 in chromatic mode (20 and 34
   on baritone), the printed count matches the noteheads, and the concert endpoints still read
   56/88, 49/81, 44/76, 37/69 (36/69 on baritone with low A) in the chart readout.
6. Transposition: the page's **function** `writtenKey(fifths, family)` is called with the signed
   fifths of all 12 concert keys and compared against the pinned table — not a pasted table
   compared with itself. The caller's sign convention is asserted in the same test (D♭ is −5,
   not 5), and the page's prose states the ≥ 8♯ respell rule.
7. At **both** widths: `documentElement.scrollWidth <= innerWidth + 1` (the tolerance keeps a
   classic scrollbar from failing a correct page), every row laid out, and **all row heights
   equal to each other within 1 px** (so "fixed height" is a tested claim, not an adjective).
   At 1440 the chart's own scroller must additionally **fit** horizontally
   (`scrollWidth <= clientWidth`); at 500 it may scroll by design (`scrollWidth > clientWidth`
   allowed) with every row still laid out.
8. The reed section's size line changes with the selected instrument and all four names are
   distinct (soprano ≠ alto ≠ tenor ≠ baritone).

**B. Ship checks — shell, after push, not runnable from the page:**

1. Poll `https://fred09280928.github.io/pitchy/instsax/` until it returns 200 (Pages rebuild
   takes ~30–90 s) rather than assuming the first request is live.
2. `shasum -a 256` the **deployed** file against the **unprobed** local `instsax/index.html` —
   comparing against the probe copy would fail by construction.
3. Fetch the site home page and assert it carries `href="instsax/"` with the "Sax Intro" label —
   a page nobody can reach is not shipped.
4. Assert `instsax/` contains nothing but `index.html` — the probe copy lives outside the repo
   and must never be served.
5. Screenshot the live URL and read it.

### Implementation steps
1. ~~Draft the 34 rows and reconcile the inventory.~~ **Done and pinned above** — transcribed
   from two independent charts by parser, diffed note for note (32 shared notes, 0
   disagreements), inventory reconciled to 24 keys. **Still to do: the user's spot-check** of
   twelve rows spanning the range — A3, B♭3, B3, C4, C♯4, D4, G♯4, C♯5, D5, F♯5, F6, F♯6.
2. Build `instsax/index.html` skeleton: selector, the four sections, sticky jump-nav,
   InstPiano's card idiom and palette.
3. Draw the key column + side circles from the reconciled inventory; render one verified row.
4. Stacked row renderer: 33/34 rows, each `written name · staff fragment (with ledger lines) ·
   key column · concert name`; octave sub-headers; fixed row height; tapping a row plays it and
   expands its readout line.
5. Range component: written treble staff; concert staff (one or two) with the C4 split and two
   y-axes, InstPiano's helper reused per staff.
6. Transposition as a function — `writtenKey(concertFifths, family)` with the ≥ 8♯ respell —
   rendered from it, with the rule in words under the table.
7. Reeds table + per-instrument size line; the four basics blocks.
8. Wire the selector: range, chart, readout, transposition emphasis **and the reed size line**
   re-render (the strength table and the basics do not).
9. Sound: reed voice at concert pitch, first-touch unlock.
10. Add the 🎷 Sax Intro card to the site home page and link `instsax/`.
11. Run proof test A (eight runs), then ship checks B; screenshot the live URL at 1440 and
    500 px and play one note on a phone to confirm the unlock.

### Risks

- **The fingering table is the only place a real error can hide.** Mitigated by step 1 (source:
  published chart), the user's spot-check, the adjacency test and the pinned goldens.
- **Baritone low A** is not universal, and **the high F♯ key is not either** — student and older
  horns stop at F, so F♯6 is a real top note only on instruments that carry `hiF#`. The page
  says this rather than implying every sax reaches F♯6 by key.
- **Hand assignment of pinky/thumb keys** is drafted above and settled by the chart in step 1.
- **Sax timbre from oscillators** will not convince a player; it is a reference beep and the
  page says so.

### Resolved with the user

Chart mode: **all 33/34 rows stacked as a printed-style chart, scrolled vertically** (not one
note at a time). The rest of the data model is unchanged.

---

## Key Signatures page (`scale/`)

The board at the top is a table of the fifteen major keys: eight columns, the n-th sharp key on
top and the n-th flat key below it, each block carrying its relative minor and three staves
(treble / alto / bass). C appears in both rows because it has zero accidentals, so the sixteen
blocks are fifteen unique keys.

**Enharmonic marking.** Three pairs in that table spell the same twelve pitches — B = C♭,
F♯ = G♭, C♯ = D♭ — and each pair owns one hue, applied to *both* of its blocks:

| pair | class | hue |
| --- | --- | --- |
| B = C♭ | `.e1` | teal `#2ec4b6` |
| F♯ = G♭ | `.e2` | pink `#ff6fa5` |
| C♯ = D♭ | `.e3` | violet `#b98cff` |

- `ENH` / `ENH_PARTNER` in the script are the only place the pairing is declared; `makeBlock()`
  adds the class and a `title` naming the partner. Do not re-derive pairs per column — B/Cb and
  C#/Db sit in *different* columns (5 and 7), so column pairing says nothing about enharmonics.
- `.pick.eN .keys .major, .pick.eN .keys .minor` is the only styling hook: the pair hue lives on the
  key names (B / G♯m), never on the block. Keep it that way — the block's border and fill belong to
  the selection, so a coloured frame can only ever mean "this is the key you picked".
- The legend above the board is the key that makes the colours readable: a colour with no label
  is decoration. It names both keys of each pair plus one line of meaning ("identical notes").
- The footer's "major in gold, minor in blue-grey" rule is now qualified by the pairs; if a fourth
  colour ever appears, keep that sentence in step with the table above it.

## Notes
- All logic inline in `<script>` tag inside index.html — no build step
- `audio.js` and `staff.js` are legacy modules; inline code supersedes them
- abcjs-basic handles all notation rendering; `x` spacer for centering
- SVG piano primed for click handlers (each `<rect>` has `data-note`)
- Server: `cd Pitchy && python3 -m http.server 8080`
- iPhone: `http://<mac-ip>:8080`
- Debug elements (`#staff-question`, `#abc-text`) hidden via CSS, kept in DOM
