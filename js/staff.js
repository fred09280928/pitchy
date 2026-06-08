/**
 * Pitchy — Canvas staff renderer for music notation.
 * Draws notes on treble / bass / grand staves with accidentals and ledger lines.
 * Also renders piano keys for interactive displays.
 */
import { noteColorMap } from './audio.js';

// ── Note positions (lines & spaces) measured in half-steps from bottom line ──
// Bottom line = 0, first space above = 1, next line = 2, ... up to octave

/** Treble clef: note name → half-step position (0 = bottom line = E4) */
const TREBLE_POSITIONS = {
  E4: 0, F4: 1, G4: 2, A4: 3, B4: 4,
  C5: 5, D5: 6, E5: 7, F5: 8, G5: 9, A5: 10, B5: 11, C6: 12,
};

/** Bass clef: note name → half-step position (0 = bottom line = G2) */
const BASS_POSITIONS = {
  G2: 0, A2: 1, B2: 2, C3: 3, D3: 4, E3: 5, F3: 6, G3: 7, A3: 8, B3: 9,
  C4: 10, D4: 11, E4: 12,
};

// ── Drawing constants ────────────────────────────────────────────
const LINE_GAP = 10;          // px between two staff lines
const SHARP_OFFSET = -15;     // accidental x-offset relative to notehead centre
const LEDGER_EXTRA = 10;      // ledger-line overhang past notehead edge

/**
 * Draw a single notehead (filled oval) on the canvas.
 * The notehead is centred at (x, y) with the specified vertical radius.
 */
function drawNotehead(ctx, x, y, color, headRadius) {
  ctx.beginPath();
  ctx.ellipse(x, y, headRadius, headRadius * 0.75, -0.3, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1;
  ctx.stroke();
}

/**
 * Draw a sharp (#) symbol at (x, y) — centred on the line/space.
 */
function drawSharp(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(0.7, 0.7);
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';

  // Two vertical-ish parallel lines
  for (const dx of [-2, 2]) {
    ctx.beginPath();
    ctx.moveTo(dx, -6);
    ctx.lineTo(dx, 6);
    ctx.stroke();
  }

  // Two horizontal cross-strokes (slanted)
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1.5;
  for (const dy of [-2, 2]) {
    ctx.beginPath();
    ctx.moveTo(-5, dy - 1);
    ctx.lineTo(5, dy + 1);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draw a flat (b) symbol at (x, y).
 */
function drawFlat(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';

  // Vertical stem
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.lineTo(0, -6);
  ctx.stroke();

  // Curved bowl (quarter note head shape)
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.quadraticCurveTo(6, -4, 6, 0);
  ctx.quadraticCurveTo(6, 4, 0, 6);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw ledger lines above/below the staff where needed.
 * @param {number} pos — half-step position (0 = bottom line)
 * @param {number} lineY — y-coord of the staff's bottom line
 * @param {number} cx — centre x of the note
 */
function drawLedgerLines(ctx, pos, lineY, cx, headRadius, staffLineCount) {
  // Staff spans positions 0 to (staffLineCount - 1)*2
  const topPos = (staffLineCount - 1) * 2;
  if (pos >= 0 && pos <= topPos) return; // No ledger needed

  const step = LINE_GAP; // each half-step is one line-gap
  const ledgerX1 = cx - headRadius - LEDGER_EXTRA;
  const ledgerX2 = cx + headRadius + LEDGER_EXTRA;
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1;

  if (pos < 0) {
    // Below staff — draw at half-step -1, -3, -5, …
    for (let p = -1; p >= pos; p -= 2) {
      const y = lineY + (p * step);
      ctx.beginPath();
      ctx.moveTo(ledgerX1, y);
      ctx.lineTo(ledgerX2, y);
      ctx.stroke();
    }
  } else {
    // Above staff — draw at half-step topPos+1, topPos+3, …
    for (let p = topPos + 1; p <= pos; p += 2) {
      const y = lineY - (p - topPos) * step;
      ctx.beginPath();
      ctx.moveTo(ledgerX1, y);
      ctx.lineTo(ledgerX2, y);
      ctx.stroke();
    }
  }
}

/**
 * Draw the treble clef symbol (simplified) at (x, y).
 * y should be the centre of the staff.
 */
function drawTrebleClef(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(0.5, 0.5);
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // A simplified ornamental G-clef — a swooping spiral
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.bezierCurveTo(20, 30, 25, 15, 15, 0);
  ctx.bezierCurveTo(5, -15, -10, -10, -8, 5);
  ctx.bezierCurveTo(-6, 20, 10, 25, 15, 15);

  ctx.bezierCurveTo(20, 5, 8, -5, 0, 0);
  ctx.bezierCurveTo(-8, 5, -5, 15, 5, 20);
  ctx.stroke();

  // Vertical stroke through centre
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -35);
  ctx.lineTo(0, 35);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draw the bass clef symbol (simplified) at (x, y).
 */
function drawBassClef(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(0.5, 0.5);
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';

  // F-clef: curved body with two dots to the right
  ctx.beginPath();
  ctx.arc(0, 5, 18, Math.PI * 0.2, Math.PI * 1.6);
  ctx.stroke();

  // Vertical stem going down
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -5);
  ctx.lineTo(0, 30);
  ctx.stroke();

  // Dots
  ctx.fillStyle = '#000';
  for (const dy of [-4, 4]) {
    ctx.beginPath();
    ctx.arc(18, dy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// ══════════════════════════════════════════════════════════════════
//  Public API
// ══════════════════════════════════════════════════════════════════

/**
 * Render a single note on the canvas.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object}        note          — { name:'C', accidental:'#'|'b'|null, octave:4 }
 * @param {'treble'|'bass'|'grand'} clef
 * @param {number}        x             — horizontal centre of notehead (px)
 * @param {number}        y             — vertical position of the bottom staff line (px) — see DrawStaff
 * @param {object}        [options]     — { staffWidth, headRadius, scale }
 */
export function DrawNote(ctx, note, clef, x, y, options = {}) {
  const noteName = note.name + (note.octave || 4);
  const positions = clef === 'bass' ? BASS_POSITIONS : TREBLE_POSITIONS;
  const halfPos = positions[noteName];
  if (halfPos === undefined) {
    console.warn(`DrawNote: position unknown for ${noteName} on ${clef} staff`);
    return;
  }

  const scale = options.scale || 1;
  const headRadius = (options.headRadius || 6) * scale;
  const step = LINE_GAP * scale;               // half-step pixel distance (gap between line and space)
  const lineCount = 5;                        // lines on a single staff
  const bottomLineY = y;                      // y of bottom staff line
  const noteY = bottomLineY - halfPos * step; // note centre

  // ── Accidental ──
  if (note.accidental) {
    const ax = x + SHARP_OFFSET * scale;
    if (note.accidental === '#') {
      drawSharp(ctx, ax, noteY);
    } else if (note.accidental === 'b') {
      drawFlat(ctx, ax, noteY);
    }
  }

  // ── Ledger lines ──
  drawLedgerLines(ctx, halfPos, bottomLineY, x, headRadius, lineCount);

  // ── Notehead ──
  const color = noteColorMap[note.name] || '#000';
  drawNotehead(ctx, x, noteY, color, headRadius);
}

/**
 * Draw the staff lines.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {'treble'|'bass'|'grand'} clef
 * @param {number} x    — left edge of the staff (px)
 * @param {number} y    — y-coord of the BOTTOM staff line (px)
 * @param {number} width — total width of the staff (px)
 * @returns {number} the bottom y of the drawn staff (for chaining grand staves)
 */
export function DrawStaff(ctx, clef, x, y, width) {
  const gap = LINE_GAP;
  const lineSpacing = gap * 2; // full step between lines

  if (clef === 'grand') {
    // Upper staff (treble) — 5 lines, same orientation
    const upperTop = DrawStaff(ctx, 'treble', x, y, width);
    // Gap between staves = ~1 line-spacing
    const lowerY = y - 4 * lineSpacing + gap * 5 + gap;
    DrawStaff(ctx, 'bass', x, lowerY, width);
    return lowerY;
  }

  // Single staff: 5 lines, drawn bottom-to-top
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    const ly = y - i * lineSpacing;
    ctx.beginPath();
    ctx.moveTo(x, ly);
    ctx.lineTo(x + width, ly);
    ctx.stroke();
  }

  // Clef symbol
  const clefX = x + gap * 0.8;
  const centreY = y - 2 * lineSpacing;
  if (clef === 'treble') {
    drawTrebleClef(ctx, clefX, centreY);
  } else if (clef === 'bass') {
    drawBassClef(ctx, clefX, centreY);
  }

  return y - 4 * lineSpacing; // return top line y for chaining
}

/**
 * Draw a piano key.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} note     — { name:'C', accidental:'#'|'b'|null }
 * @param {number} x        — left edge of the key (px)
 * @param {number} y        — top edge of the key (px)
 * @param {number} width    — key width (px)
 * @param {number} height   — key height (px)
 * @param {boolean} pressed — if true, fill with note colour
 */
export function DrawPianoKey(ctx, note, x, y, width, height, pressed) {
  const isBlack = !!note.accidental;
  const color = noteColorMap[note.name] || '#888';

  if (isBlack) {
    // Black key — narrower, drawn on top of the natural
    const bw = width * 0.55;
    const bh = height * 0.6;
    const bx = x - bw / 2;
    ctx.fillStyle = pressed ? color : '#222';
    ctx.fillRect(bx, y, bw, bh);
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, y, bw, bh);
  } else {
    // White key
    ctx.fillStyle = pressed ? color : '#f0f0f0';
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = '#bbb';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, width, height);

    // Note name label
    ctx.fillStyle = pressed ? '#fff' : '#555';
    ctx.font = `${Math.min(width * 0.24, 12)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(note.name, x + width / 2, y + height - 6);
  }
}
