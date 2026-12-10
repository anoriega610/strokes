import { appHtml } from './app.mjs';
// Open spots: Add Guest leaves a spot open, a guest opens the invite link and fills it (the host's list updates on
// its own, without wiping what the host is typing), and spots nobody filled drop out when the round starts.
import { walkTo } from './walk.mjs';
import { JSDOM } from 'jsdom'; import fs from 'fs'; import { makeServer } from './fake.mjs'; import { fileURLToPath } from 'url';
const ROOT = fileURLToPath(new URL('..', import.meta.url)), SHOTS = (process.env.SHOT_DIR || (await import('os')).tmpdir()) + '/';
const html = appHtml(), courses = fs.readFileSync(ROOT + 'courses.json', 'utf8');
const errs = [], shared = [], wait = ms => new Promise(r => setTimeout(r, ms));
const srv = makeServer(); srv.db.autoConfirm = true; srv.addUser('alex@example.com', 'Alex'); srv.addUser('nick@example.com', 'Nick');
srv.db.friendships.push({ id: 'f1', requester: 'u-alex', addressee: 'u-nick', status: 'accepted' });
function device(nm, url) {
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: url || 'https://s.test/#account', beforeParse(w) {
    w.ResizeObserver = class { observe() {} disconnect() {} }; w.fetch = async () => ({ ok: true, json: async () => JSON.parse(courses) }); w.matchMedia = () => ({ matches: false }); w.scrollTo = () => {}; w.CSS = { escape: s => s };
    Object.defineProperty(w.navigator, 'share', { value: async o => shared.push(o.text) });
    w.STROKES_CONFIG = { supabaseUrl: 'x', supabaseAnonKey: 'y' }; w.supabase = { createClient: () => srv.client() };
    w.addEventListener('error', e => errs.push(nm + ': ' + e.message)); w.console.error = (...a) => errs.push(nm + ' console: ' + a.map(x => x?.message || String(x)).join(' ')); } });
  const w = dom.window, d = w.document;
  return { w, d, T: s => [...d.querySelectorAll(s)].map(e => e.textContent.replace(/\s+/g, ' ').trim()),
    click: async (s, ms = 80) => { const el = d.querySelector(s); if (!el) throw new Error(nm + ' missing ' + s + ' @ ' + w.location.hash); el.click(); await wait(ms); },
    sub: async s => { d.querySelector(s).dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await wait(300); },
    local: () => JSON.parse(w.localStorage.getItem('strokes-v1')) };
}
const dump = (D, n) => fs.writeFileSync(SHOTS + '_shot_' + n + '.html', '<!doctype html>' + D.d.documentElement.outerHTML.replace(/<script[\s\S]*?<\/script>/g, ''));
const signIn = async (D, e) => { D.d.querySelector('#acEmail').value = e; D.d.querySelector('#acPass').value = 'golf123'; await D.sub('#authForm'); await wait(400); };
const A = device('alex'); await wait(120); await signIn(A, 'alex@example.com');
A.w.location.hash = '#round'; await wait(100); await walkTo(A.d, A.w, 'players');
await A.click('[data-act=addPlayer]', 120); await A.click('[data-act=addPlayer]', 120);
const spots = () => [...A.d.querySelectorAll('.pspot .spotname')];
console.log('open spots:', spots().length, '| count:', A.T('main .card .chip.end')[0], '| blocked:', A.T('.stepblock').join('') || 'no', '| placeholder:', spots()[0]?.placeholder);
await A.click('[data-act=shareLink][data-k=join]', 500); const url = shared.pop().match(/https:\S+/)[0];
// Alex starts typing a name in the second spot while Gina opens the link
const typing = spots()[1]; typing.focus(); typing.value = 'Ki';
const G = device('gina', url); await wait(600);
console.log('gina sees claim list:', G.T('.claimopt').length);
G.d.querySelector('#jnFirst').value = 'Gina'; G.d.querySelector('#jnLast').value = 'Lopez'; await G.sub('#joinForm'); await wait(500);
console.log('gina:', G.T('main h2')[0]);
await wait(9000);   // Alex's phone picks up the join
const sp = spots();
console.log('host list:', A.T('.plist .prow2 .pinfo b').join(' / '), '| joined chip:', A.T('.chip.good').includes('Joined with your link'));
console.log('still typing:', sp.length, sp[0]?.value, '| focused:', A.d.activeElement === sp[0]);
console.log('server claim:', srv.db.live_rounds[0].state.joins.map(j => j.name + '>' + (j.claims ? 'spot' : 'new')).join(','));
sp[0].value = ''; sp[0].blur();
dump(A, 'openspots');
await walkTo(A.d, A.w, 'start'); await A.click('[data-act=startRound]', 300);
await wait(1500); console.log('after start:', A.local().round.playing.map(i => A.local().players.find(p => p.id === i)?.name).join(', '));
console.log('ERRORS:', JSON.stringify(errs));
process.exit(0);
