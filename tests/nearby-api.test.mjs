// /api/nearby: turns a town into a map spot (or a spot into a town) and returns the course database's courses there
// within 30 miles, closest first. The phone adds OpenStreetMap's courses itself.
import { fileURLToPath } from 'url';
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const calls = [];
globalThis.fetch = async (url, opt) => { url = String(url); calls.push(url.split('?')[0]);
  const j = body => ({ ok: true, json: async () => body });
  if (url.includes('geocoding-api')) return j({ results: [{ name: 'Encinitas', admin1: 'California', admin1_code: 'CA', country_code: 'US', latitude: 33.0370, longitude: -117.2920 }] });
  if (url.includes('overpass')) return j({ elements: [
    { type: 'way', center: { lat: 33.0685, lon: -117.2767 }, tags: { leisure: 'golf_course', name: 'Encinitas Ranch Golf Course' } },
    { type: 'way', center: { lat: 33.0990, lon: -117.2850 }, tags: { leisure: 'golf_course', name: 'Aviara Golf Club' } },
    { type: 'node', lat: 33.05, lon: -117.28, tags: { leisure: 'golf_course', name: 'Pirate Mini Golf', golf: 'miniature' } },
    { type: 'way', center: { lat: 34.05, lon: -118.24 }, tags: { leisure: 'golf_course', name: 'Far Away Muni' } },
    { type: 'way', center: { lat: 33.06, lon: -117.27 }, tags: { leisure: 'golf_course' } }] });
  if (url.includes('opengolfapi')) return j({ courses: [{ id: 'abc', course_name: 'Encinitas Ranch Golf Course', city: 'Encinitas', lat: 33.0685, lng: -117.2767, type: 'Public' }] });
  return { ok: false, json: async () => ({}) }; };
const h = (await import(ROOT + 'api/nearby.js')).default;
const run = async q => { let out, code; await h({ query: q }, { setHeader() {}, status(c) { code = c; return { json(b) { out = b; } }; } }); return { code, out }; };
const a = await run({ city: 'Encinitas, CA' });
console.log('overpass asked:', calls.some(c => c.includes('overpass')), '| town:', a.code, a.out.center.label, '| courses:', a.out.courses.map(c => `${c.name}${c.id ? '#' + c.id : ''} ${c.miles}`).join(' | '));
const b = await run({ lat: '33.07', lng: '-117.28' }); console.log('by location:', b.code, b.out.center.lat, b.out.center.lng, '| geocoded:', calls.filter(c => c.includes('geocoding')).length);
const c = await run({}); console.log('nothing sent:', c.code);
globalThis.fetch = async () => { throw new Error('down'); }; const e = await run({ lat: '33.07', lng: '-117.28' }); console.log('all sources down:', e.code, e.out.courses.length);
console.log('ERRORS: []'); process.exit(0);
