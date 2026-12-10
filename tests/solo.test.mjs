import { appHtml } from './app.mjs';
// Playing alone: "1-5 Players" on Play, a one-player round passes the Players step, solo games (no money) run.
import { walkTo } from './walk.mjs';
import { JSDOM } from 'jsdom'; import fs from 'fs'; import { fileURLToPath } from 'url';
const ROOT = fileURLToPath(new URL('..', import.meta.url)), SHOTS = (process.env.SHOT_DIR || (await import('os')).tmpdir()) + '/';
const html = appHtml(), courses = fs.readFileSync(ROOT + 'courses.json', 'utf8');
const errs = [], wait = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://s.test/#round', beforeParse(w) {
  w.ResizeObserver = class { observe() {} disconnect() {} }; w.fetch = async () => ({ ok: true, json: async () => JSON.parse(courses) }); w.matchMedia = () => ({ matches: false }); w.scrollTo = () => {}; w.CSS = { escape: s => s };
  w.addEventListener('error', e => errs.push(e.message)); w.console.error = (...a) => errs.push(a.map(x => x?.message || String(x)).join(' ')); } });
const w = dom.window, d = w.document, T = s => [...d.querySelectorAll(s)].map(e => e.textContent.replace(/\s+/g, ' ').trim());
const dump = n => fs.writeFileSync(SHOTS + '_shot_' + n + '.html', '<!doctype html>' + d.documentElement.outerHTML.replace(/<script[\s\S]*?<\/script>/g, ''));
const click = async (sel, ms = 60) => { const el = d.querySelector(sel); if (!el) throw new Error('missing ' + sel + ' on ' + w.location.hash); el.click(); await wait(ms); };
await wait(200);
console.log('players:', T('main .card h2')[0], '|', T('main .card .chip.end')[0], '| blocked:', T('.stepblock').join('') || 'no');
await click('.stepnav .pri'); console.log('first option:', T('[data-act=pickSize] b')[0], '|', T('[data-act=pickSize] span')[0]);
await walkTo(d, w, 'start');
console.log('solo games offered:', T('.gpick [data-act=addGame]').filter(t => /Beat Your Handicap|Stableford Target|Par Hunt/.test(t)).length, '| skins offered:', !!d.querySelector('[data-act=addGame][data-t=skins]'), '| skins under other games:', T('details .live li').some(t => /^Skins/.test(t)));
for (const t of ['beatidx', 'stbsolo', 'parhunt']) await click(`[data-act=addGame][data-t=${t}]`);
await click('[data-act=startRound]', 200);
for (let h = 0; h < 9; h++) { d.querySelector('[data-act=go][data-fill]').click(); await wait(25); }
console.log('live:', T('#view .live li, .live li').join(' | '));
await click('[data-act=discShow][data-v=games]').catch(() => {});
w.location.hash = '#discover'; await wait(120); await click('[data-act=discShow][data-v=games]');
console.log('discover sections:', T('main section h2').join(' / '), '| solo money:', T('#gk-Solo .gfacts div')[2]);
console.log('kind row:', T('.gkseg button').join(', '));
await click('[data-act=discKind][data-v=Team]'); console.log('team only:', T('main section h2').join(' / '), '| on:', T('.gkseg button.on')[0]);
await click('[data-act=discKind][data-v=MultiTeam]'); console.log('multi-team only:', T('main section h2').join(' / '));
await click('.gkseg [data-act=discKind][data-v=MultiTeam]'); console.log('tap again shows all:', T('main section h2').length);
dump('solo');
console.log('ERRORS:', JSON.stringify(errs));
process.exit(0);
