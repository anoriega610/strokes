// GET /api/greens?lat=33.068&lng=-117.277   →  the golf holes mapped around that spot (2 km), for on-course yardages
//   →  { holes: [{ ref, par, tee: [lat, lng], green: [lat, lng], front: [lat, lng], back: [lat, lng] }] }
// From OpenStreetMap (Overpass API, no key): each golf=hole line runs tee → green; golf=green outlines give front/back.
// Cached by Vercel for a week per rounded spot.
export const config = { maxDuration: 45 };
const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
const timed = (url, opt = {}, ms = 9000) => { const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms); return fetch(url, { ...opt, signal: ac.signal }).finally(() => clearTimeout(t)); };
async function overpass(q, diag) {
  for (const u of OVERPASS) {
    try { const r = await timed(u, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'Strokes golf app (strokes-golf-games.vercel.app)' }, body: 'data=' + encodeURIComponent(q) }, 13000);
      const txt = await r.text(); let j = null; try { j = JSON.parse(txt); } catch (_) {}
      if (r.ok && j && Array.isArray(j.elements) && !j.remark) return j;
      diag.push(new URL(u).host + ': ' + r.status + ' ' + String(j?.remark || txt).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160)); } catch (e) { diag.push(new URL(u).host + ': ' + (e.name === 'AbortError' ? 'timed out' : e.message)); }
  }
  return null;
}
// flat-earth metres are plenty at golf-hole scale
const xy = (o, p) => [(p[1] - o[1]) * 111320 * Math.cos(o[0] * Math.PI / 180), (p[0] - o[0]) * 110540];
const dist = (a, b) => { const [x, y] = xy(a, b); return Math.hypot(x, y); };
function inside(pt, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [yi, xi] = poly[i], [yj, xj] = poly[j];
  if ((xi > pt[1]) !== (xj > pt[1]) && pt[0] < (yj - yi) * (pt[1] - xi) / (xj - xi) + yi) c = !c; } return c; }

export function buildHoles(elements) {
  const holes = [], greens = [];
  for (const e of elements || []) {
    const t = e.tags || {}, pts = (e.geometry || []).map(g => [g.lat, g.lon]);
    if (t.golf === 'hole' && pts.length >= 2) holes.push({ ref: parseInt(t.ref, 10) || null, par: parseInt(t.par, 10) || null, pts });
    else if (t.golf === 'green' && pts.length >= 3) greens.push(pts);
  }
  return holes.filter(h => h.ref >= 1 && h.ref <= 18).map(h => {
    const tee = h.pts[0], end = h.pts[h.pts.length - 1], prev = h.pts[h.pts.length - 2];
    // the green this hole ends on: the outline holding the line's end, else the closest within 40 m
    let g = greens.find(p => inside(end, p));
    if (!g) { const near = greens.map(p => ({ p, d: Math.min(...p.map(q => dist(q, end))) })).sort((a, b) => a.d - b.d)[0]; if (near && near.d < 40) g = near.p; }
    let front = null, back = null, green = end;
    if (g) {
      // front and back: the outline's nearest and farthest points along the line of play
      const [dx, dy] = xy(prev, end), L = Math.hypot(dx, dy) || 1, along = q => { const [x, y] = xy(prev, q); return (x * dx + y * dy) / L; };
      const s = [...g].sort((a, b) => along(a) - along(b)); front = s[0]; back = s[s.length - 1];
      green = [g.reduce((a, q) => a + q[0], 0) / g.length, g.reduce((a, q) => a + q[1], 0) / g.length];
    }
    const r6 = p => p && [Math.round(p[0] * 1e6) / 1e6, Math.round(p[1] * 1e6) / 1e6];
    return { ref: h.ref, par: h.par, tee: r6(tee), green: r6(green), front: r6(front), back: r6(back) };
  });
}

export default async function handler(req, res) {
  const lat = parseFloat(req.query.lat), lng = parseFloat(req.query.lng);
  if (!isFinite(lat) || !isFinite(lng)) return res.status(400).json({ error: 'Send a location.' });
  const la = Math.round(lat * 200) / 200, ln = Math.round(lng * 200) / 200;   // ~500 m grid so a whole course shares the cache
  const q = `[out:json][timeout:25];way["golf"~"^(hole|green)$"](around:2000,${la},${ln});out geom;`;
  const diag = [], j = await overpass(q, diag);
  if (!j) { res.setHeader('Cache-Control', 'no-store'); return res.status(200).json({ holes: [], error: 'The course map is busy right now. Try again in a minute.', diag }); }
  res.setHeader('Cache-Control', 's-maxage=604800, stale-while-revalidate=2592000');
  res.status(200).json({ center: [la, ln], holes: buildHoles(j.elements) });
}
