import { appHtml } from './app.mjs';
// Discover opens on Courses: a course near you (from the area you type), course pages with contact details and a
// tee time link, your best score and birdies, and per-hole longest drive / closest to the pin entered while scoring.
// Play opens on 4Some / Multi-Group / League.
import { walkTo } from './walk.mjs';
import { JSDOM } from 'jsdom'; import fs from 'fs'; import { fileURLToPath } from 'url';
const ROOT = fileURLToPath(new URL('..', import.meta.url)), SHOTS = (process.env.SHOT_DIR || (await import('os')).tmpdir()) + '/';
const html = appHtml(), courses = fs.readFileSync(ROOT + 'courses.json', 'utf8');
const UUID = '153d9fce-cd3e-42a7-bca6-71b41f400dc3', UUID2 = '253d9fce-cd3e-42a7-bca6-71b41f400dc4';
const SEARCH = { courses: [{ id: UUID, name: 'Encinitas Ranch Golf Course', city: 'Encinitas', state: 'CA', par: 72, holes: 18, type: 'Public' }, { id: UUID2, name: 'Encinitas Executive', city: 'Encinitas', state: 'CA', par: 54, holes: 18, type: 'Public' }] };
const COURSE = { id: 'oga-' + UUID, name: 'Encinitas Ranch Golf Course', city: 'Encinitas, CA', holeCount: 18, par: [4,4,3,5,4,4,3,4,5,4,4,3,5,4,4,3,4,5], si: Array.from({ length: 18 }, (_, i) => i + 1),
  tees: [{ name: 'Blue (M)', rating: 71.4, slope: 128, yards: 6587, holes: Array(18).fill(366) }], info: { phone: '760.944.1936', website: 'https://www.encinitasranchgolf.com/', address: '1275 Quail Gardens Dr, Encinitas, CA 92024, USA', type: 'Public', booking: 'https://book.example/encinitas' } };
const NEAR = { center: { lat: 33.07, lng: -117.27, label: 'Encinitas, CA' }, courses: [{ name: 'Encinitas Ranch Golf Course', id: UUID, lat: 33.07, lng: -117.28, miles: 0.6, city: 'Encinitas', type: 'Public' }] };
// the map, as OpenStreetMap returns it: hole 1 runs north from [33, -117]; its green spans 33.0029–33.0031
const g = (lat, lon) => ({ lat, lon });
const OSM_HOLES = { elements: [{ type: 'way', tags: { golf: 'hole', ref: '1', par: '4' }, geometry: [g(33, -117), g(33.002, -117), g(33.003, -117)] },
  { type: 'way', tags: { golf: 'green' }, geometry: [g(33.0029, -117.0001), g(33.0029, -116.9999), g(33.0031, -116.9999), g(33.0031, -117.0001), g(33.0029, -117.0001)] }] };
const OSM_COURSES = { elements: [{ type: 'way', center: { lat: 33.1, lon: -117.29 }, tags: { leisure: 'golf_course', name: 'Aviara Golf Club' } }, { type: 'node', lat: 33.05, lon: -117.28, tags: { leisure: 'golf_course', name: 'Pirate Mini Golf', golf: 'miniature' } }] };
let POS = [33, -117];
const calls = [], errs = [], wait = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://s.test/#home', beforeParse(w) {
  w.ResizeObserver = class { observe() {} disconnect() {} }; w.matchMedia = () => ({ matches: false }); w.scrollTo = () => {}; w.CSS = { escape: s => s }; w.open = () => null;
  w.fetch = async (url, opt) => { url = String(url); calls.push(url.split('?')[0]); const q = String(opt?.body?.get?.('data') || ''); const body = url.includes('overpass') ? (q.includes('golf_course') ? OSM_COURSES : OSM_HOLES) : url.startsWith('api/nearby') ? NEAR : url.startsWith('api/search') ? SEARCH : url.startsWith('api/course') ? COURSE : JSON.parse(courses); return { ok: true, json: async () => body }; };
  Object.defineProperty(w.navigator, 'geolocation', { value: { getCurrentPosition: (ok) => setTimeout(() => ok({ coords: { latitude: POS[0], longitude: POS[1], accuracy: 5 } }), 5) } });
  w.addEventListener('error', e => errs.push(e.message)); w.console.error = (...a) => errs.push(a.map(x => x?.message || String(x)).join(' ')); } });
const w = dom.window, d = w.document, T = s => [...d.querySelectorAll(s)].map(e => e.textContent.replace(/\s+/g, ' ').trim());
const dump = n => fs.writeFileSync(SHOTS + '_shot_' + n + '.html', '<!doctype html>' + d.documentElement.outerHTML.replace(/<script[\s\S]*?<\/script>/g, ''));
const click = async (sel, ms = 60) => { const el = d.querySelector(sel); if (!el) throw new Error('missing ' + sel + ' on ' + w.location.hash); el.click(); await wait(ms); };
const go = async h => { w.location.hash = h; await wait(150); };
const local = () => JSON.parse(w.localStorage.getItem('press-golf-v1') || w.localStorage.getItem(Object.keys(w.localStorage).find(k => /golf|strokes/.test(k) && w.localStorage.getItem(k).includes('"rounds"'))) || '{}');
await wait(200);
// Play landing
await go('#round'); console.log('play landing:', T('main .modes button b').join(', '));
await click('[data-act=playMode][data-v=league]'); console.log('league opens:', w.location.hash, '| tab lit:', d.querySelector('#tabs a.on')?.getAttribute('href'));
await go('#round'); await click('[data-act=playMode][data-v=multi]'); console.log('multi picked:', w.location.hash, '| step:', T('.wizhead h1, .wizhead h2')[0]);
await go('#home'); await click('#tabs a.playtab', 150); console.log('play tab after setup started:', T('main .modes button b').join(', '), '| continue:', !!d.querySelector('[data-act=playContinue]'));
// Discover: Courses first, spotlight asks for an area
await go('#discover'); console.log('discover tabs:', T('.discseg button').join(', '), '| on:', T('.discseg button.on')[0], '| first card:', T('main section h2')[0], '| location button:', !!d.querySelector('[data-act=nearMe]'));
d.querySelector('#areaCity').value = 'Encinitas'; d.querySelector('#areaForm').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await wait(200);
console.log('near:', T('.nearbar b')[0], '| sections:', T('main section h2').join(' / '));
console.log('featured:', T('.spot .spotmain b')[0], '| all near:', T('.nearlist li').join(' | '));
dump('discover');
await click('[data-act=discShow][data-v=games]'); console.log('games view jump box gone:', !d.querySelector('.gjump'), '| sections:', T('main section h2').join(' / '));
// Course page from the spotlight
await click('[data-act=discShow][data-v=courses]'); await click('.nearlist li a', 250);
console.log('course page:', w.location.hash, '|', T('main h1')[0], '| book:', d.querySelector('.cacts a.pri')?.getAttribute('href'), '| call:', d.querySelector('.cacts a[href^="tel:"]')?.getAttribute('href'), '| site:', !!d.querySelector('.cacts a[href*="encinitasranch"]'));
console.log('course facts:', T('.chead .hint')[0], '| address:', T('.chead p')[1]);
console.log('tee grid:', T('.tgrid thead th').join(' | '), '||', T('.tgrid tbody tr').join(' || '));
console.log('holes listed:', d.querySelectorAll('.hlist li').length, '| hole 3:', T('.hlist li')[2]);
dump('course');
// Play a round there with a longest drive on 1 and closest to the pin on 3
await click('.cacts [data-act=discSave]', 250); console.log('saved, play here:', !!d.querySelector('.cacts [data-act=playCourse]'));
await click('.cacts [data-act=playCourse]', 150); console.log('round course:', w.location.hash);
{ await click('[data-act=addPlayer]', 100); const i = [...d.querySelectorAll('input[data-k=name]')].find(x => !x.value); i.value = 'Jack Ryan'; i.dispatchEvent(new w.Event('change', { bubbles: true })); await wait(80); }
console.log('setup step:', T('.wizhead h1')[0]);
await walkTo(d, w, 'start'); await click('[data-act=startRound]', 200);
console.log('hole box:', T('.hstat summary')[0], '| gps buttons:', T('.gpsbox button').join(', '));
await click('[data-act=gpsCheck]', 120); console.log('distance:', T('.gpsnums div').join(' | ')); console.log('map asked from phone:', calls.some(c => c.includes('overpass')));
await click('[data-act=gpsDrive]', 80); console.log('drive started:', T('.gpsdrive')[0], '| button:', T('[data-act=gpsDrive]')[0]);
POS = [33.0024, -117]; await click('[data-act=gpsDrive]', 120); console.log('drive:', T('.gpsbox .hint').pop(), '| LD box:', T('.hstat summary')[0]); await click('[data-act=gpsCheck]', 120); dump('gps');
const meBtn = () => d.querySelector('.hstat [data-act=hsPick]');
d.querySelector('.hstat').open = true; d.querySelector('#hsVal').value = '288'; await click('[data-act=hsSave]');
console.log('after LD:', T('.hstat summary')[0]);
for (let h = 0; h < 2; h++) { d.querySelector('[data-act=go][data-fill]').click(); await wait(30); }
console.log('hole 3 box:', T('.hstat summary')[0]);
await click('.hstat [data-act=hsPick]'); d.querySelector('#hsVal').value = '7'; await click('[data-act=hsSave]');
for (let h = 2; h < 18; h++) { d.querySelector('[data-act=go][data-fill]').click(); await wait(20); }
await go('#round'); await click('[data-act=finishRound]', 300);
await go('#course/oga-' + UUID); await wait(100);
console.log('your rounds:', T('.cstats div').join(' | '));
console.log('records:', T('.crec li')[0], '| hole 1:', T('.hlist li')[0], '| hole 3:', T('.hlist li')[2]);
dump('course_after');
await go('#player/me'); dump('profile'); console.log('profile tab:', d.querySelector('#tabs a.on')?.id, '| tabs:', T('#tabs a span').join(', '));
console.log('ERRORS:', JSON.stringify(errs));
process.exit(0);
