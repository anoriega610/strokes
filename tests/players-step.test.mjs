import { appHtml } from './app.mjs';
// Players step: your 4Some up top with Add Guest and open spots, Your People (search, most played first) and
// Your Groups as dropdowns; a 4Some holds up to 5, then everything else locks.
import { openPlayers } from './walk.mjs';
import { JSDOM } from 'jsdom'; import fs from 'fs'; import { fileURLToPath } from 'url';
const ROOT = fileURLToPath(new URL('..', import.meta.url)), SHOTS = (process.env.SHOT_DIR || (await import('os')).tmpdir()) + '/';
const html = appHtml(), courses = fs.readFileSync(ROOT + 'courses.json', 'utf8');
const errs = [], wait = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://s.test/?demo=1#round', beforeParse(w) {
  w.ResizeObserver = class { observe() {} disconnect() {} }; w.fetch = async () => ({ ok: true, json: async () => JSON.parse(courses) }); w.matchMedia = () => ({ matches: false }); w.scrollTo = () => {}; w.CSS = { escape: s => s };
  w.addEventListener('error', e => errs.push(e.message)); w.console.error = (...a) => errs.push(a.map(x => x?.message || String(x)).join(' ')); } });
const w = dom.window, d = w.document, T = s => [...d.querySelectorAll(s)].map(e => e.textContent.replace(/\s+/g, ' ').trim());
const dump = n => fs.writeFileSync(SHOTS + '_shot_' + n + '.html', '<!doctype html>' + d.documentElement.outerHTML.replace(/<script[\s\S]*?<\/script>/g, ''));
const click = async (sel, ms = 60) => { const el = d.querySelector(sel); if (!el) throw new Error('missing ' + sel); el.click(); await wait(ms); };
const tick = async el => { el.checked = true; el.dispatchEvent(new w.Event('change', { bubbles: true })); await wait(60); };
await wait(200);
await click('[data-act=discardRound]'); await click('[data-act=discardRound]'); await click('#tabs a.playtab', 100); if (d.querySelector('[data-act=startOver]')) await click('[data-act=startOver]', 100);
console.log('top:', T('main .card h2')[0], '|', T('main .card .chip.end')[0], '| room:', T('.pslot')[0], '| guest button:', T('[data-act=addPlayer]')[0]);
console.log('people closed:', !d.querySelector('#peopleQ'), '|', T('[data-act=pDrop][data-k=people]')[0]);
await openPlayers(d);
const order = T('#peopleList .pinfo b'); console.log('people order:', order.join(' / '));
const q = d.querySelector('#peopleQ'); q.value = order[1].slice(0, 3); q.dispatchEvent(new w.Event('input', { bubbles: true })); await wait(30);
console.log('search shows:', [...d.querySelectorAll('#peopleList > li')].filter(li => !li.hidden).map(li => li.querySelector('b').textContent).join(' / '));
q.value = 'zzzz'; q.dispatchEvent(new w.Event('input', { bubbles: true })); await wait(30); console.log('no match note:', !d.querySelector('#peopleNone').hidden);
q.value = ''; q.dispatchEvent(new w.Event('input', { bubbles: true })); await wait(30);
for (let k = 0; k < 4; k++) { const c = d.querySelector('#peopleList [data-play]:not(:checked)'); if (!c) break; await tick(c); await openPlayers(d); }
await click('[data-act=addPlayer]', 100); console.log('after adds + guest:', T('main .card .chip.end')[0], '| guest disabled:', d.querySelector('[data-act=addPlayer]').disabled, '| locked rows:', d.querySelectorAll('#peopleList input:disabled').length, '| room:', T('.pslot')[0] || 'none', '| open spot rows:', d.querySelectorAll('.pspot').length);
dump('players_full'); await click('[data-act=pDrop][data-k=people]'); await click('[data-act=pDrop][data-k=people]');
console.log('ERRORS:', JSON.stringify(errs));
process.exit(0);
