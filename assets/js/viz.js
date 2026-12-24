// The doppel field. Everything is drawn with Canvas 2D at runtime: no images,
// no sprites, no webfonts. Two populations of points sit on the same
// phyllotaxis spiral, one for you and one for the twin. The twin's points are
// displaced by how little it knows you; as it learns, the two fields
// interleave and the links between them shorten. That is the whole visual
// language of the product: one shape slowly becoming two of the same.

import { rng } from './util.js';

const YOU = [125, 249, 208];     // mint
const TWIN = [167, 139, 250];    // violet
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

export function field(canvas, opts = {}) {
  const ctx = canvas.getContext('2d', { alpha: true });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let sim = opts.similarity ?? 0.1;
  let n = opts.count ?? 90;
  const r = rng(opts.seed || 'doppel');
  const jitter = Array.from({ length: n }, () => ({ a: r() * Math.PI * 2, d: 0.4 + r() * 1.6, p: r() * Math.PI * 2 }));
  let w = 0, h = 0, raf = 0, t0 = performance.now(), alive = true;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    w = Math.max(1, rect.width); h = Math.max(1, rect.height);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(now) {
    const time = reduce ? 0 : (now - t0) / 1000;
    const cx = w / 2, cy = h / 2;
    const R = Math.min(w, h) * 0.44;
    const spread = 1 - sim;
    ctx.clearRect(0, 0, w, h);

    // horizon arcs
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.strokeStyle = '#2a303c';
    ctx.lineWidth = 1;
    for (let k = 1; k <= 3; k++) {
      ctx.beginPath(); ctx.arc(cx, cy, R * (0.42 + k * 0.22), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();

    const pts = [];
    for (let i = 0; i < n; i++) {
      const f = i / n;
      const rad = R * Math.sqrt(f);
      const ang = i * GOLDEN + time * 0.06;
      const j = jitter[i];
      const ax = cx + Math.cos(ang) * rad;
      const ay = cy + Math.sin(ang) * rad;
      const breathe = reduce ? 0 : Math.sin(time * 0.9 + j.p) * 1.2;
      const off = spread * (10 + j.d * 26) + breathe;
      const bx = cx + Math.cos(ang + j.a * spread * 0.5) * (rad + off * 0.35) + Math.cos(j.a) * off * 0.6;
      const by = cy + Math.sin(ang + j.a * spread * 0.5) * (rad + off * 0.35) + Math.sin(j.a) * off * 0.6;
      pts.push([ax, ay, bx, by, f]);
    }

    // links
    for (const [ax, ay, bx, by] of pts) {
      const d = Math.hypot(bx - ax, by - ay);
      const a = Math.max(0, 0.55 - d / 140);
      if (a <= 0.01) continue;
      const g = ctx.createLinearGradient(ax, ay, bx, by);
      g.addColorStop(0, `rgba(${YOU.join(',')},${a})`);
      g.addColorStop(1, `rgba(${TWIN.join(',')},${a})`);
      ctx.strokeStyle = g; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    }

    // points
    for (const [ax, ay, bx, by, f] of pts) {
      ctx.fillStyle = `rgba(${YOU.join(',')},${0.35 + 0.5 * (1 - f)})`;
      ctx.beginPath(); ctx.arc(ax, ay, 1.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(${TWIN.join(',')},${0.3 + 0.5 * (1 - f)})`;
      ctx.beginPath(); ctx.arc(bx, by, 1.4, 0, Math.PI * 2); ctx.fill();
    }

    // core
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.5);
    core.addColorStop(0, `rgba(255,255,255,${0.1 + sim * 0.22})`);
    core.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.5, 0, Math.PI * 2); ctx.fill();

    if (!reduce && alive) raf = requestAnimationFrame(draw);
  }

  const ro = new ResizeObserver(() => { resize(); if (reduce) draw(performance.now()); });
  ro.observe(canvas);
  resize();
  raf = requestAnimationFrame(draw);

  return {
    set(v) { sim = v; if (reduce) draw(performance.now()); },
    stop() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); }
  };
}

// A compact signature for cards and share links: deterministic from a seed.
export function sigil(canvas, seed, similarity = 0.4) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const w = rect.width || 64, h = rect.height || 64;
  canvas.width = w * dpr; canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const r = rng(seed);
  const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.4;
  ctx.clearRect(0, 0, w, h);
  const n = 16;
  for (let i = 0; i < n; i++) {
    const ang = i * GOLDEN;
    const rad = R * Math.sqrt(i / n);
    const off = (1 - similarity) * (2 + r() * 8);
    const ax = cx + Math.cos(ang) * rad, ay = cy + Math.sin(ang) * rad;
    const bx = ax + Math.cos(ang + r()) * off, by = ay + Math.sin(ang + r()) * off;
    ctx.strokeStyle = `rgba(${YOU.join(',')},0.5)`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.fillStyle = `rgba(${TWIN.join(',')},0.8)`;
    ctx.beginPath(); ctx.arc(bx, by, 1.2, 0, Math.PI * 2); ctx.fill();
  }
}
