// The doppel field, wireframe edition.
//
// Still one quantity, drawn honestly: two populations of points on the same
// phyllotaxis spiral, you and the twin, converging as the twin learns. In this
// skin it is rendered as a placeholder slot — dashed bounds, corner ticks, a
// greyscale field — because colour, motion and illustration belong to the
// design template that replaces this. The geometry is the part worth keeping.
//
// Static by choice: wireframes do not animate. Redrawn on resize and whenever
// the value changes.

import { rng } from './util.js';

const INK = '22,24,26';
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

function dashedRect(ctx, x, y, w, h) {
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = `rgba(${INK},0.3)`;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.restore();
}

function cornerTicks(ctx, x, y, w, h, len = 9) {
  ctx.save();
  ctx.strokeStyle = `rgba(${INK},0.75)`;
  ctx.lineWidth = 1;
  const pts = [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]];
  for (const [px, py, dx, dy] of pts) {
    ctx.beginPath();
    ctx.moveTo(px + 0.5 + dx * len, py + 0.5);
    ctx.lineTo(px + 0.5, py + 0.5);
    ctx.lineTo(px + 0.5, py + 0.5 + dy * len);
    ctx.stroke();
  }
  ctx.restore();
}

export function field(canvas, opts = {}) {
  const ctx = canvas.getContext('2d', { alpha: true });
  let sim = opts.similarity ?? 0.1;
  const n = opts.count ?? 90;
  const r = rng(opts.seed || 'doppel');
  const jitter = Array.from({ length: n }, () => ({ a: r() * Math.PI * 2, d: 0.4 + r() * 1.6 }));
  let w = 0, h = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    w = Math.max(1, rect.width); h = Math.max(1, rect.height);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw() {
    const cx = w / 2, cy = h / 2;
    const R = Math.min(w, h) * 0.42;
    const spread = 1 - sim;
    ctx.clearRect(0, 0, w, h);

    // the slot itself
    dashedRect(ctx, 0, 0, w, h);
    cornerTicks(ctx, 0, 0, w, h);

    // reference rings, the way a layout shows a circle before art exists
    ctx.save();
    ctx.setLineDash([2, 5]);
    ctx.strokeStyle = `rgba(${INK},0.18)`;
    ctx.lineWidth = 1;
    for (let k = 1; k <= 3; k++) {
      ctx.beginPath(); ctx.arc(cx, cy, R * (0.35 + k * 0.22), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();

    const pts = [];
    for (let i = 0; i < n; i++) {
      const f = i / n;
      const rad = R * Math.sqrt(f);
      const ang = i * GOLDEN;
      const j = jitter[i];
      const ax = cx + Math.cos(ang) * rad;
      const ay = cy + Math.sin(ang) * rad;
      const off = spread * (10 + j.d * 24);
      const bx = ax + Math.cos(j.a) * off;
      const by = ay + Math.sin(j.a) * off;
      pts.push([ax, ay, bx, by, f]);
    }

    // links: the shorter they get, the closer the twin is
    ctx.save();
    ctx.lineWidth = 1;
    for (const [ax, ay, bx, by] of pts) {
      const d = Math.hypot(bx - ax, by - ay);
      const a = Math.max(0, 0.4 - d / 150);
      if (a <= 0.012) continue;
      ctx.strokeStyle = `rgba(${INK},${a})`;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    }
    ctx.restore();

    // you: solid dots. twin: open squares. Difference by form, not by hue.
    for (const [ax, ay, bx, by, f] of pts) {
      ctx.fillStyle = `rgba(${INK},${0.3 + 0.45 * (1 - f)})`;
      ctx.beginPath(); ctx.arc(ax, ay, 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(${INK},${0.25 + 0.4 * (1 - f)})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(bx) - 1.5, Math.round(by) - 1.5, 3, 3);
    }

    // scale note, as on any annotated placeholder
    ctx.save();
    ctx.fillStyle = `rgba(${INK},0.45)`;
    ctx.font = '500 9px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText(`PROXIMITY ${String(Math.round(sim * 100)).padStart(2, '0')}%`, 9, h - 9);
    ctx.textAlign = 'right';
    ctx.fillText('● YOU   ▫ TWIN', w - 9, h - 9);
    ctx.restore();
  }

  const ro = new ResizeObserver(() => { resize(); draw(); });
  ro.observe(canvas);
  resize();
  draw();

  return {
    set(v) { sim = v; draw(); },
    stop() { ro.disconnect(); }
  };
}

// Compact signature for the wordmark: deterministic from a seed.
export function sigil(canvas, seed, similarity = 0.4) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const w = rect.width || 24, h = rect.height || 24;
  canvas.width = w * dpr; canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const r = rng(seed);
  const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.36;
  ctx.clearRect(0, 0, w, h);
  const n = 12;
  for (let i = 0; i < n; i++) {
    const ang = i * GOLDEN;
    const rad = R * Math.sqrt(i / n);
    const off = (1 - similarity) * (1.5 + r() * 5);
    const ax = cx + Math.cos(ang) * rad, ay = cy + Math.sin(ang) * rad;
    const bx = ax + Math.cos(ang + r()) * off, by = ay + Math.sin(ang + r()) * off;
    ctx.strokeStyle = `rgba(${INK},0.35)`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.fillStyle = `rgba(${INK},0.8)`;
    ctx.fillRect(Math.round(bx) - 1, Math.round(by) - 1, 2, 2);
  }
}
