// GET /api/nearby?lat=33.07&lng=-117.27        →  golf courses within 30 miles, closest first
// GET /api/nearby?city=Encinitas, CA            →  same, centered on that town
//   →  { center: { lat, lng, label }, courses: [{ name, lat, lng, miles, id? }] }
// Courses come from OpenStreetMap (Overpass API, no key), with OpenGolfAPI's town search mixed in so most
// entries carry an OpenGolfAPI id for the course page. Cached by Vercel for a day per rounded location.
import { OGA } from './_lib.js';

const RADIUS_MI = 30;
const miles = (a, b, c, d) => { const R = 3958.8, t = x => x * Math.PI / 180, dl = t(c - a), dn = t(d - b);
  const h = Math.sin(dl / 2) ** 2 + Math.cos(t(a)) * Math.cos(t(c)) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const norm = s => String(s || '').toLowerCase().replace(/golf (course|club|links)|country club|\bgc\b|\bcc\b|the /g, '').replace(/[^a-z0-9]/g, '');

export default async function handler(req, res) {
  try {
    let lat = parseFloat(req.query.lat), lng = parseFloat(req.query.lng), label = '';
    const cityQ = String(req.query.city || '').trim().slice(0, 60);
    if (!isFinite(lat) || !isFinite(lng)) {
      const city = cityQ.split(',')[0].trim(); if (!city) return res.status(400).json({ error: 'Send a location or a town.' });
      const g = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=5&language=en&format=json&name=${encodeURIComponent(city)}`)).json();
      const state = cityQ.split(',')[1]?.trim().toLowerCase();
      const hit = (g.results || []).find(x => x.country_code === 'US' && (!state || [x.admin1, x.admin1_code].some(a => String(a || '').toLowerCase().startsWith(state)))) || (g.results || []).find(x => x.country_code === 'US');
      if (!hit) return res.status(200).json({ center: null, courses: [], error: `Couldn't find ${city}.` });
      lat = hit.latitude; lng = hit.longitude; label = [hit.name, hit.admin1_code || hit.admin1].filter(Boolean).join(', ');
    }
    lat = Math.round(lat * 100) / 100; lng = Math.round(lng * 100) / 100;   // ~1 km, so nearby people share the cache
    const out = new Map();
    const add = c => { if (!c.name || !isFinite(c.lat) || !isFinite(c.lng)) return; const m = miles(lat, lng, c.lat, c.lng); if (m > RADIUS_MI) return;
      const k = norm(c.name), old = out.get(k); if (!old || (!old.id && c.id)) out.set(k, { ...old, ...c, miles: Math.round(m * 10) / 10 }); };
    // 1) OpenStreetMap: every golf course within the radius
    const q = `[out:json][timeout:20];nwr["leisure"="golf_course"](around:${Math.round(RADIUS_MI * 1609.34)},${lat},${lng});out center tags 300;`;
    const osm = fetch('https://overpass-api.de/api/interpreter', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'Strokes golf app' }, body: 'data=' + encodeURIComponent(q) })
      .then(r => r.ok ? r.json() : { elements: [] }).catch(() => ({ elements: [] }));
    // 2) OpenGolfAPI town search (gives ids for course pages) for the town typed in
    const town = (label || cityQ).split(',')[0].trim();
    const oga = town ? fetch(`${OGA}/courses/search?q=${encodeURIComponent(town)}`, { headers: { accept: 'application/json' } }).then(r => r.ok ? r.json() : { courses: [] }).catch(() => ({ courses: [] })) : Promise.resolve({ courses: [] });
    const [o, g] = await Promise.all([osm, oga]);
    (g.courses || []).forEach(c => add({ name: c.course_name, lat: c.lat, lng: c.lng, id: c.id, city: c.city, type: c.type || '' }));
    (o.elements || []).forEach(e => { const t = e.tags || {}; if (/miniature|driving_range/.test(t.golf || '') || /mini|putt|driving range|disc golf|foot ?golf/i.test(t.name || '')) return;
      add({ name: t.name, lat: e.lat ?? e.center?.lat, lng: e.lon ?? e.center?.lon, city: t['addr:city'] || '' }); });
    const courses = [...out.values()].sort((a, b) => a.miles - b.miles).slice(0, 60);
    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
    res.status(200).json({ center: { lat, lng, label }, courses });
  } catch (e) {
    console.error(e);
    res.status(502).json({ error: 'Nearby courses are unavailable right now.' });
  }
}
