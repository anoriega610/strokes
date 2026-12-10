import { appHtml } from './app.mjs';
// Chat (iPhone app only): friend-to-friend messages and league chat, unread counts, the language filter,
// reporting a message and blocking a person. On the website it says chat is in the app. Leagues show on Social.
import { walkTo } from './walk.mjs';
import { JSDOM } from 'jsdom'; import fs from 'fs'; import { makeServer } from './fake.mjs'; import { fileURLToPath } from 'url';
const ROOT = fileURLToPath(new URL('..', import.meta.url)), SHOTS = (process.env.SHOT_DIR || (await import('os')).tmpdir()) + '/';
const html = appHtml(), courses = fs.readFileSync(ROOT + 'courses.json', 'utf8');
const errs = [], shared = [], wait = ms => new Promise(r => setTimeout(r, ms));
const srv = makeServer(); srv.db.autoConfirm = true; srv.addUser('alex@example.com', 'Alex'); srv.addUser('nick@example.com', 'Nick');
srv.db.friendships.push({ id: 'f1', requester: 'u-alex', addressee: 'u-nick', status: 'accepted' });
srv.db.leagues.push({ id: 'lg1', name: 'Tuesday League', owner: 'u-alex', settings: { format: 'points' }, invite_code: 'abcabcabcabc', created_at: new Date().toISOString() });
srv.db.league_members.push({ league_id: 'lg1', user_id: 'u-alex', status: 'joined' }, { league_id: 'lg1', user_id: 'u-nick', status: 'joined' });
function device(nm, url, app = true) {
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: url || 'https://s.test/#account', beforeParse(w) {
    w.ResizeObserver = class { observe() {} disconnect() {} }; w.fetch = async () => ({ ok: true, json: async () => JSON.parse(courses) }); w.matchMedia = () => ({ matches: false }); w.scrollTo = () => {}; w.CSS = { escape: s => s };
    Object.defineProperty(w.navigator, 'share', { value: async o => shared.push(o.text) }); if (app) w.Capacitor = { isNativePlatform: () => true };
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
const send = async (D, text) => { D.d.querySelector('#chatBody').value = text; await D.sub('#chatForm'); await wait(400); };
const A = device('alex'); await wait(120); await signIn(A, 'alex@example.com');
const N = device('nick'); await wait(120); await signIn(N, 'nick@example.com');
A.w.location.hash = '#social'; await wait(900);
console.log('social cards:', A.T('#view > section h2').join(' / '));
console.log('alex messages:', A.T('.chatlist .pinfo b').join(', '), '| message a friend:', A.T('.card .btn.small').filter(t => /Nick/.test(t)).join(','));
await A.click('a.btn.small[href^="#chat/D:"]', 600);
console.log('dm open:', A.w.location.hash.startsWith('#chat/D:'), '|', A.T('.chathead h1')[0], '| tab lit:', A.d.querySelector('#tabs a.on')?.getAttribute('href'));
await send(A, 'Tee time 8:10 Saturday?');
console.log('alex sees:', A.T('.msg p').join(' | '));
await send(A, 'that was a badword shot'); console.log('filter:', A.T('.chatbox .warn')[0], '| saved:', srv.db.chat_messages.length);
N.w.location.hash = '#social'; await wait(900);
console.log('nick list:', N.T('.chatlist li').map(t => t.replace(/\s+/g, ' ')).join(' || '));
await N.click('.chatlist a[href^="#chat/D:"]', 700);
console.log('nick sees:', N.T('.msg p').join(' | '), '| report button:', N.T('.msg [data-act=chatReport]').length);
await send(N, "In. Bring cash.");
await wait(4500); console.log('alex gets reply:', A.T('.msg p').join(' | '));
await N.click('[data-act=chatReport]', 300); console.log('report:', srv.db.chat_reports.length, srv.db.chat_reports[0]?.body, '|', N.T('.chathead .hint')[0]);
await N.click('[data-act=chatBlock]', 400); console.log('nick blocked:', srv.db.chat_blocks.map(b => b.blocker + '>' + b.blocked).join(','), '| nick sees alex now:', N.T('.msg p').filter(t => /Tee time/.test(t)).length, '| form gone:', !N.d.querySelector('#chatForm'));
await send(A, 'hello?'); console.log('alex after block:', A.T('.chatbox .warn')[0]);
await N.click('[data-act=chatBlock]', 400); console.log('unblocked:', srv.db.chat_blocks.length);
// League chat from the league page (on Social)
A.w.location.hash = '#leagues/lg1'; await wait(500); console.log('league tab lit:', A.d.querySelector('#tabs a.on')?.getAttribute('href'), '| chat button:', A.T('a.btn[href="#chat/L:lg1"]')[0]);
await A.click('a.btn[href="#chat/L:lg1"]', 500); await send(A, 'Who has a 7:30 Tuesday?');
N.w.location.hash = '#chat/L:lg1'; await wait(800); console.log('nick league chat:', N.T('.msg .msender').join(','), '|', N.T('.msg p').join(' | '));
dump(N, 'chat');
// On the website (not the app), chat isn't offered
const W = device('web', undefined, false); await wait(120); await signIn(W, 'nick@example.com'); W.w.location.hash = '#social'; await wait(700);
console.log('web:', W.T('#view > section').find(t => /Messages/.test(t)), '| no chat list:', !W.d.querySelector('.chatlist'));
W.w.location.hash = '#player/u-alex'; await wait(600); console.log('web profile message button:', !!W.d.querySelector('a[href^="#chat/"]'));
N.w.location.hash = '#player/u-alex'; await wait(600); console.log('app profile message button:', !!N.d.querySelector('a[href^="#chat/"]'));
console.log('ERRORS:', JSON.stringify(errs));
process.exit(0);
