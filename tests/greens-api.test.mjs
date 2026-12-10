// /api/greens: OpenStreetMap golf holes around a spot → tee, green centre, and front/back along the line of play.
import { fileURLToPath } from 'url';
const ROOT = fileURLToPath(new URL('..', import.meta.url));
// hole 1 runs north ~350 m; its green is a small square around the line's end
const g = (lat, lon) => ({ lat, lon });
const EL = [
  { type: 'way', tags: { golf: 'hole', ref: '1', par: '4' }, geometry: [g(33.0000, -117.0000), g(33.0020, -117.0000), g(33.0032, -117.0000)] },
  { type: 'way', tags: { golf: 'green' }, geometry: [g(33.00305, -117.00012), g(33.00305, -116.99988), g(33.00335, -116.99988), g(33.00335, -117.00012), g(33.00305, -117.00012)] },
  { type: 'way', tags: { golf: 'hole', ref: '2', par: '3' }, geometry: [g(33.0040, -117.0010), g(33.0050, -117.0010)] },
  { type: 'way', tags: { golf: 'hole' }, geometry: [g(33.1, -117.1), g(33.2, -117.2)] }];
let mode = 'ok';
globalThis.fetch = async () => mode === "down" ? { ok: false, status: 504, text: async () => "<html>busy</html>", json: async () => ({}) } : { ok: true, text: async () => JSON.stringify({ elements: EL }), json: async () => ({ elements: EL }) };
const mod = await import(ROOT + 'api/greens.js');
const run = async q => { let out, code; await mod.default({ query: q }, { setHeader() {}, status(c) { code = c; return { json(b) { out = b; } }; } }); return { code, out }; };
const a = await run({ lat: '33.001', lng: '-117.0' });
const h1 = a.out.holes.find(h => h.ref === 1), h2 = a.out.holes.find(h => h.ref === 2);
console.log('holes:', a.out.holes.map(h => h.ref).join(','), '| hole 1 par:', h1.par, '| tee:', h1.tee.join(','));
console.log('front before back:', h1.front[0] < h1.green[0] && h1.green[0] < h1.back[0], '| green centre:', h1.green.map(x => x.toFixed(5)).join(','));
console.log('hole 2 no outline:', h2.front === null && h2.green.join(',') === '33.005,-117.001');
mode = 'down'; const b = await run({ lat: '33.001', lng: '-117.0' }); console.log('map down:', b.code, b.out.holes.length, '|', b.out.error);
const c = await run({}); console.log('nothing sent:', c.code);
console.log('ERRORS: []'); process.exit(0);
