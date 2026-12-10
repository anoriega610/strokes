// Strokes · Small tools used everywhere
// Part of the app script, loaded in order by index.html (all files share one scope).
/* =========================================================
   1. HELPERS – small tools used everywhere
   ========================================================= */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const sum = a => a.reduce((x, y) => x + (+y || 0), 0);
const HOLES = [...Array(18).keys()];                       // [0..17]
const usd = n => '$' + (Number.isInteger(+n) ? +n : (+n).toFixed(2));
const fmt = n => { const a = Math.round(Math.abs(n) * 100) / 100; const s = Number.isInteger(a) ? a : a.toFixed(2);
  return (n > 0.004 ? '+$' : n < -0.004 ? '−$' : '$') + s; };
const cls = n => n > 0.004 ? 'pos' : n < -0.004 ? 'neg' : '';
const showIdx = i => i == null ? '–' : i < 0 ? '+' + Math.abs(i).toFixed(1) : (+i).toFixed(1);
const today = () => new Date().toISOString().slice(0, 10);

// OpenStreetMap's Overpass API, asked from the phone itself (it blocks shared cloud servers like ours).
// Answers are saved on the phone so each course is only asked for once in a while.
const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
async function osmQuery(q, cacheKey, maxAgeMs) {
  if (cacheKey) { try { const c = JSON.parse(store.get(cacheKey) || 'null'); if (c && Date.now() - c.t < maxAgeMs) return c.els; } catch (_) {} }
  for (const u of OVERPASS) {
    try { const ac = new AbortController(), t = setTimeout(() => ac.abort(), 15000);
      const r = await fetch(u, { method: 'POST', body: new URLSearchParams({ data: q }), signal: ac.signal }); clearTimeout(t);
      const j = await r.json(); if (Array.isArray(j.elements) && !j.remark) { if (cacheKey) try { store.set(cacheKey, JSON.stringify({ t: Date.now(), els: j.elements })); } catch (_) {} return j.elements; }
    } catch (_) {}
  }
  throw new Error('The course map is busy right now. Try again in a minute.');
}
// Golf holes from the map: each golf=hole line runs tee → green; golf=green outlines give the front and back
function osmHoles(elements) {
  const xy = (o, p) => [(p[1] - o[1]) * 111320 * Math.cos(o[0] * Math.PI / 180), (p[0] - o[0]) * 110540], dist = (a, b) => Math.hypot(...xy(a, b));
  const inside = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [yi, xi] = poly[i], [yj, xj] = poly[j];
    if ((xi > pt[1]) !== (xj > pt[1]) && pt[0] < (yj - yi) * (pt[1] - xi) / (xj - xi) + yi) c = !c; } return c; };
  const holes = [], greens = [];
  for (const e of elements || []) { const t = e.tags || {}, pts = (e.geometry || []).map(g => [g.lat, g.lon]);
    if (t.golf === 'hole' && pts.length >= 2) holes.push({ ref: parseInt(t.ref, 10) || null, par: parseInt(t.par, 10) || null, pts });
    else if (t.golf === 'green' && pts.length >= 3) greens.push(pts); }
  return holes.filter(h => h.ref >= 1 && h.ref <= 18).map(h => {
    const tee = h.pts[0], end = h.pts[h.pts.length - 1], prev = h.pts[h.pts.length - 2];
    let g = greens.find(p => inside(end, p));
    if (!g) { const near = greens.map(p => ({ p, d: Math.min(...p.map(q => dist(q, end))) })).sort((a, b) => a.d - b.d)[0]; if (near && near.d < 40) g = near.p; }
    let front = null, back = null, green = end;
    if (g) { const [dx, dy] = xy(prev, end), L = Math.hypot(dx, dy) || 1, along = q => { const [x, y] = xy(prev, q); return (x * dx + y * dy) / L; };
      const srt = [...g].sort((a, b) => along(a) - along(b)); front = srt[0]; back = srt[srt.length - 1];
      green = [g.reduce((a, q) => a + q[0], 0) / g.length, g.reduce((a, q) => a + q[1], 0) / g.length]; }
    return { ref: h.ref, par: h.par, tee, green, front, back };
  });
}
