// GET /api/nearby?lat=33.07&lng=-117.27        →  golf courses within 30 miles, closest first
// GET /api/nearby?city=Encinitas, CA            →  same, centered on that town
//   →  { center: { lat, lng, label }, courses: [{ name, lat, lng, miles, id? }] }
// This finds the spot (a town → map location, or a location → town name) and the course database's courses in that
// town, with OpenGolfAPI ids for course pages. The phone then adds every course on OpenStreetMap within 30 miles
// (OpenStreetMap's servers block shared cloud addresses like ours). Cached by Vercel for a day per rounded location.
import { OGA } from './_lib.js';

export const config = { maxDuration: 25 };
const RADIUS_MI = 30;
// fetch with a time limit, so one slow source can't sink the whole answer
const timed = (url, opt = {}, ms = 8000) => { const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
  return fetch(url, { ...opt, signal: ac.signal }).finally(() => clearTimeout(t)); };
const miles = (a, b, c, d) => { const R = 3958.8, t = x => x * Math.PI / 180, dl = t(c - a), dn = t(d - b);
  const h = Math.sin(dl / 2) ** 2 + Math.cos(t(a)) * Math.cos(t(c)) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const norm = s => String(s || '').toLowerCase().replace(/golf (course|club|links)|country club|\bgc\b|\bcc\b|the /g, '').replace(/[^a-z0-9]/g, '');

export default async function handler(req, res) {
  try {
    let lat = parseFloat(req.query.lat), lng = parseFloat(req.query.lng), label = '';
    const cityQ = String(req.query.city || '').trim().slice(0, 60);
    if (!isFinite(lat) || !isFinite(lng)) {
      const city = cityQ.split(',')[0].trim(); if (!city) return res.status(400).json({ error: 'Send a location or a town.' });
      const g = await (await timed(`https://geocoding-api.open-meteo.com/v1/search?count=5&language=en&format=json&name=${encodeURIComponent(city)}`)).json();
      const state = cityQ.split(',')[1]?.trim().toLowerCase();
      const hit = (g.results || []).find(x => x.country_code === 'US' && (!state || [x.admin1, x.admin1_code].some(a => String(a || '').toLowerCase().startsWith(state)))) || (g.results || []).find(x => x.country_code === 'US');
      if (!hit) return res.status(200).json({ center: null, courses: [], error: `Couldn't find ${city}.` });
      lat = hit.latitude; lng = hit.longitude; label = [hit.name, hit.admin1_code || hit.admin1].filter(Boolean).join(', ');
    }
    else {   // a location only: look up the town name (OpenStreetMap) for the label and the course-database search
      try { const r = await timed(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=10&lat=${lat}&lon=${lng}`, { headers: { 'user-agent': 'Strokes golf app (strokes-golf-games.vercel.app)', 'accept-language': 'en' } }, 5000);
        const a = (await r.json()).address || {}; label = [a.city || a.town || a.village || a.suburb || a.county, a['ISO3166-2-lvl4']?.split('-')[1] || a.state].filter(Boolean).join(', '); } catch (_) {}
    }
    lat = Math.round(lat * 100) / 100; lng = Math.round(lng * 100) / 100;   // ~1 km, so nearby people share the cache
    const out = new Map();
    const add = c => { if (!c.name || !isFinite(c.lat) || !isFinite(c.lng)) return; const m = miles(lat, lng, c.lat, c.lng); if (m > RADIUS_MI) return;
      const k = norm(c.name), old = out.get(k); if (!old || (!old.id && c.id)) out.set(k, { ...old, ...c, miles: Math.round(m * 10) / 10 }); };
    // OpenGolfAPI town search (gives ids for course pages) for the town typed in
    const town = (label || cityQ).split(',')[0].trim();
    const oga = town ? timed(`${OGA}/courses/search?q=${encodeURIComponent(town)}`, { headers: { accept: 'application/json' } }, 8000).then(r => r.ok ? r.json() : { courses: [] }).catch(() => ({ courses: [] })) : Promise.resolve({ courses: [] });
    const g = await oga;
    (g.courses || []).forEach(c => add({ name: c.course_name, lat: c.lat, lng: c.lng, id: c.id, city: c.city, type: c.type || '' }));
    const courses = [...out.values()].sort((a, b) => a.miles - b.miles).slice(0, 60);
    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
    res.status(200).json({ center: { lat, lng, label }, courses });
  } catch (e) {
    console.error(e);
    res.status(200).json({ center: null, courses: [], error: 'Nearby courses are unavailable right now. Try again in a minute.' });
  }
}
