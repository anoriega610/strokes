import { appHtml } from './app.mjs';
// Play's start screen, Play Again (last round's group, course and games), Close/Continue Setup, and the
// round-in-progress strip on the other tabs.
import { walkTo, stepOf } from './walk.mjs';
import { JSDOM } from 'jsdom'; import fs from 'fs'; import { fileURLToPath } from 'url';
const ROOT = fileURLToPath(new URL('..', import.meta.url)), SHOTS = (process.env.SHOT_DIR || (await import('os')).tmpdir()) + '/';
const html = appHtml(), courses = fs.readFileSync(ROOT + 'courses.json', 'utf8');
const errs = [], wait = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://s.test/?demo=1#round', beforeParse(w) {
  w.ResizeObserver = class { observe() {} disconnect() {} }; w.fetch = async () => ({ ok: true, json: async () => JSON.parse(courses) }); w.matchMedia = () => ({ matches: false }); w.scrollTo = () => {}; w.CSS = { escape: s => s };
  w.addEventListener('error', e => errs.push(e.message)); w.console.error = (...a) => errs.push(a.map(x => x?.message || String(x)).join(' ')); } });
const w = dom.window, d = w.document, T = s => [...d.querySelectorAll(s)].map(e => e.textContent.replace(/\s+/g, ' ').trim());
const dump = n => fs.writeFileSync(SHOTS + '_shot_' + n + '.html', '<!doctype html>' + d.documentElement.outerHTML.replace(/<script[\s\S]*?<\/script>/g, ''));
const click = async (sel, ms = 60) => { const el = d.querySelector(sel); if (!el) throw new Error('missing ' + sel + ' on ' + stepOf(d)); el.click(); await wait(ms); };
const go = async h => { w.location.hash = h; await wait(150); };
await wait(200);
// the sample round is in progress: other tabs show the strip
await go('#social'); console.log('strip:', T('.roundbar')[0], '| link:', d.querySelector('.roundbar')?.getAttribute('href'));
await go('#home'); console.log('no strip on home:', !d.querySelector('.roundbar'));
await go('#round'); await click('[data-act=discardRound]'); await click('[data-act=discardRound]');
await go('#leagues'); console.log('strip gone after discard:', !d.querySelector('.roundbar'));
await go('#round'); console.log('play opens on:', stepOf(d), '| other starts:', T('main h2').includes('Other Ways to Start'), '| start over:', !!d.querySelector('[data-act=startOver]'));
await walkTo(d, w, 'start'); await click('[data-act=startRound]');
for (let h = 0; h < 18; h++) { d.querySelector('[data-act=go][data-fill]').click(); await wait(8); }
await click('[data-act=finishRound]', 300);
await go('#round');
console.log('after round:', stepOf(d), '| play again:', T('[data-act=playAgain]')[0], '|', T('main .card p.hint').find(t => /Play Again copies/.test(t)));
dump('playhome');
await click('[data-act=playAgain]', 100);
console.log('play again opens:', stepOf(d), '|', T('.wizhead span')[0], '| players:', JSON.parse(w.localStorage.getItem('strokes-v1') || '{}') && d.querySelectorAll('.stepnav').length);
await wait(900); { const r = JSON.parse(w.localStorage.getItem('strokes-v1')).round; console.log('round copied:', r.playing.length, 'players |', r.courseName, '|', r.games.map(g => g.type).join(',')); }
await click('[data-act=playCancel]'); console.log('close goes to:', w.location.hash);
await click('#tabs a.playtab', 150); console.log('play tab picks up:', stepOf(d), '| players:', d.querySelectorAll('.plist [data-play]:checked').length);
await click('[data-act=startOver]'); console.log('start over:', stepOf(d), '| players:', d.querySelectorAll('.plist [data-play]:checked').length);
console.log('ERRORS:', errs); process.exit(0);
