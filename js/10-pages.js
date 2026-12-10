// Strokes · Leagues, player profiles, Discover and the Game Guide
// Part of the app script, loaded in order by index.html (all files share one scope).
/* =========================================================
   8. RENDER + ROUTING – tabs live in the URL hash (#play etc.)
   ========================================================= */
// Errors the app catches and logs are reported too (uncaught ones are reported automatically)
(function () { const orig = console.error.bind(console);
  console.error = (...a) => { orig(...a); try { const err = a.find(x => x instanceof Error); if (err && window.Sentry?.captureException) Sentry.captureException(err); } catch {} }; })();
// Legal pages. LEGAL.updated changes whenever the wording does. Set LEGAL.email to a support address before launch.
const LEGAL = { app: 'Strokes', updated: 'December 1, 2026', email: 'strokesgolfgames@gmail.com' };
const legalContact = () => LEGAL.email ? `email <a href="mailto:${LEGAL.email}">${LEGAL.email}</a>` : 'use the contact link on this site';
function viewPrivacy() {
  const A = LEGAL.app;
  return `<section class="card legal"><h1>Privacy Policy</h1><p class="hint">Last updated ${LEGAL.updated}</p>
  <p>${A} is a golf scoring and side-games app. This policy explains what we collect, why, and the choices you have. We don't sell your information, and we don't show ads that track you.</p>
  <h2>What We Collect</h2>
  <ul><li><b>Account details:</b> your email address or phone number, used to sign you in.</li>
    <li><b>Profile:</b> the name, username, handicap index, GHIN number and Venmo username you choose to add.</li>
    <li><b>Golf activity:</b> the rounds you set up or join, scores, games, money totals, handicap scores you post, and the courses you search for.</li>
    <li><b>Social:</b> your friends, groups, feed posts, comments, reactions and notifications.</li>
    <li><b>Phone alerts:</b> if you turn them on, a notification address your browser creates for this device.</li>
    <li><b>On your device:</b> the app keeps a copy of your data in your browser so it works with weak signal at the course.</li></ul>
  <p>If you join a round as a guest, we store only what you type: your name, and optionally your handicap index, Venmo username and GHIN number.</p>
  <h2>Who Can See It</h2>
  <ul><li>Your friends and people in your groups see your name, username, handicap index, GHIN number and Venmo username, and the rounds you share to the feed.</li>
    <li>Anyone with a round's link can see that round's players, scores and games while the link is active. Share links only with people you trust.</li>
    <li>We don't make your information public or searchable, except that people can find you by your exact username, email or phone number to send a friend request.</li></ul>
  <h2>Services We Use</h2>
  <p>We use a few providers to run ${A}, and they handle data only to provide their service: Supabase (database and sign-in), Vercel (hosting, and anonymous page-view counts with no cookies), Sentry (error reports: when the app breaks, the error, the page and your browser type, without passwords or what you typed), Brevo (sending sign-up and password emails), Twilio (texting sign-in codes), OpenGolfAPI (course search; it receives only your search words), and Apple, Google or Mozilla (delivering phone alerts). Venmo and the USGA's GHIN site open in their own apps or sites under their own privacy policies.</p>
  <h2>Money</h2>
  <p>${A} never holds, sends or receives money. It tracks who owes whom and links to Venmo, where you pay each other directly.</p>
  <h2>Keeping and Deleting Your Data</h2>
  <p>We keep your data while you have an account. You can delete a round, a score or a feed post at any time. <b>Delete my account</b> on the Account page permanently removes your account and everything tied to it from our servers, and clears the copy on that device. Other players keep their own records of rounds you played together.</p>
  <h2>Security</h2>
  <p>Data is sent over encrypted connections, and database rules limit each person to what they're allowed to see. No system is perfectly secure, so please use a strong password.</p>
  <h2>Age</h2>
  <p>${A} includes golf betting games and is meant for adults 18 and older. It isn't directed to children, and we don't knowingly collect information from anyone under 13.</p>
  <h2>Changes and Contact</h2>
  <p>If we change this policy we'll update the date above, and tell you in the app for significant changes. Questions or requests: ${legalContact()}.</p></section>`;
}
function viewTerms() {
  const A = LEGAL.app;
  return `<section class="card legal"><h1>Terms of Service</h1><p class="hint">Last updated ${LEGAL.updated}</p>
  <p>By using ${A} you agree to these terms. If you don't agree, please don't use the app.</p>
  <h2>What ${A} Does</h2>
  <p>${A} keeps score, runs golf side games, and shows who owes whom so your group can settle up. It's for friendly games between people who know each other.</p>
  <h2>No Real-Money Gambling Service</h2>
  <p>${A} never holds, transfers or guarantees money, and it isn't a betting or gambling service. Any money you settle is between you and the other players, paid through services like Venmo under their own terms. You're responsible for following the laws where you live and play, and you must be 18 or older to use ${A}.</p>
  <h2>Handicaps and Scores</h2>
  <p>Handicap figures in ${A} are estimates for friendly games. Your official Handicap Index comes from the USGA's GHIN system. Game results depend on the scores entered; check them with your group before settling up.</p>
  <h2>Your Account and Content</h2>
  <p>Keep your sign-in details private; you're responsible for activity on your account. You own what you post. You give us permission to store and show it to the people you share it with, so the app can work. Don't post anything unlawful, harassing or that isn't yours to share, and don't misuse round or group links. We may remove content or suspend accounts that break these terms.</p>
  <h2>Messages and Chat</h2>
  <p>In the ${A} app you can message friends and chat with your leagues. There's no tolerance for objectionable content or abusive users: no harassment, threats, hate, sexual content or spam. Messages with banned language are refused. Anyone can report a message or block a person from the chat screen. We review reports within 24 hours and remove offending content and, where needed, the accounts that posted it.</p>
  <h2>Links You Share</h2>
  <p>Round and group links let anyone who has them view, join, keep score or edit, depending on the link. Share them only with people you trust.</p>
  <h2>The Service</h2>
  <p>${A} is provided "as is", without warranties of any kind. We work to keep it running and accurate but can't promise it will always be available or error-free. To the fullest extent the law allows, we aren't liable for indirect or consequential losses, or for disputes between players, including money owed. We may change or stop features, and we'll update these terms when we do; continuing to use ${A} means you accept the updated terms.</p>
  <h2>Ending Your Use</h2>
  <p>You can stop using ${A} and delete your account at any time from the Account page.</p>
  <h2>Law and Contact</h2>
  <p>These terms are governed by the laws of the State of California. Questions: ${legalContact()}.</p></section>`;
}
/* ---------- Leagues: multi-round, self-run, with a live leaderboard ----------
   The commissioner picks how it's scored. Rounds marked for the league (Event step) post each member's
   18-hole gross, net and Stableford points when the round finishes. */
const LEAGUE_FORMATS = {
  points: { name: 'Points per league day', short: 'Points', blurb: 'Everyone who plays on the same day is ranked by score, and places earn points (1st 10, 2nd 8…). Most points wins. Fair when not everyone plays every week.' },
  total: { name: 'Lowest total of best rounds', short: 'Total', blurb: 'Add up each player\'s best rounds (you choose how many). Lowest total wins.' },
  average: { name: 'Lowest scoring average', short: 'Average', blurb: 'Average of each player\'s rounds (or their best ones). Set a minimum number of rounds to qualify.' },
  stableford: { name: 'Stableford points', short: 'Stableford', blurb: 'Stableford points (bogey 1, par 2, birdie 3, eagle 4) added up across rounds, or each player\'s best rounds. Most points wins.' } };
const leagueDefaults = () => ({ format: 'points', basis: 'net', points: [10, 8, 6, 5, 4, 3, 2, 1], showUp: 0, bestN: 0, minRounds: 1, holes: 18 });
const lgCounts = (L, x) => lset(L).holes === 9 ? x.holes === 9 : x.holes >= 18;   // 9-hole leagues count 9-hole rounds only
const lset = L => ({ ...leagueDefaults(), ...(L.settings || {}) });
const lg = { open: null, msg: '', creating: false, form: null, editing: false, fix: null };
async function loadLeagues(uid) {
  const mine = await cloud.sb.from('league_members').select('league_id, status').eq('user_id', uid);
  if (mine.error) { social.leagues = []; social.leaguesMissing = tableMissing(mine.error); return; }
  social.leaguesMissing = false;
  const ids = (mine.data || []).map(m => m.league_id), joined = (mine.data || []).filter(m => m.status === 'joined').map(m => m.league_id);
  if (!ids.length) { social.leagues = []; return; }
  const [ls, pe, sc] = await Promise.all([
    cloud.sb.from('leagues').select('id, name, owner, settings, invite_code, created_at').in('id', ids),
    joined.length ? cloud.sb.rpc('league_people', { lids: joined }) : { data: [] },
    joined.length ? cloud.sb.from('league_scores').select('id, league_id, user_id, round_ref, played_on, course, holes, gross, net, points, gross_points, course_hcp, posted_by').in('league_id', joined).order('played_on', { ascending: false }) : { data: [] }]);
  social.leagues = (ls.data || []).map(L => ({ ...L, mine: (mine.data || []).find(m => m.league_id === L.id)?.status,
    members: (pe.data || []).filter(p => p.league_id === L.id), scores: (sc.data || []).filter(x => x.league_id === L.id) }))
    .sort((a, b) => (a.mine === 'invited') - (b.mine === 'invited') || String(a.name).localeCompare(String(b.name)));
}
// Standings. Only complete 18-hole rounds count. Lower is better except points formats.
function leagueBoard(L) {
  const st = lset(L), gross = st.basis === 'gross', val = x => st.format === 'stableford' ? (gross ? x.gross_points : x.points) : (gross ? x.gross : x.net);
  const rows = L.scores.filter(x => lgCounts(L, x) && val(x) != null), who = L.members.filter(m => m.status === 'joined');
  const byUser = id => rows.filter(x => x.user_id === id);
  const best = (xs, hiGood) => { const v = xs.map(Number).sort((a, b) => hiGood ? b - a : a - b); return st.bestN > 0 ? v.slice(0, st.bestN) : v; };
  let days = {};
  if (st.format === 'points') {
    const byDay = {}; rows.forEach(x => (byDay[x.played_on] ||= []).push(x));
    Object.values(byDay).forEach(list => {
      const sorted = [...list].sort((a, b) => val(a) - val(b));
      sorted.forEach(x => { const place = sorted.findIndex(y => val(y) === val(x)); (days[x.user_id] ||= []).push((st.points[place] || 0) + (+st.showUp || 0)); });   // ties share the higher place
    });
  }
  const out = who.map(m => {
    const mine = byUser(m.id), n = mine.length; let score = null, counted = n;
    if (st.format === 'points') { const p = best(days[m.id] || [], true); counted = p.length; score = p.length ? p.reduce((a, b) => a + b, 0) : null; }
    else if (st.format === 'stableford') { const p = best(mine.map(val), true); counted = p.length; score = p.length ? p.reduce((a, b) => a + b, 0) : null; }
    else if (st.format === 'total') { const p = best(mine.map(val), false); counted = p.length; score = p.length ? p.reduce((a, b) => a + b, 0) : null; }
    else { const p = best(mine.map(val), false); counted = p.length; score = p.length ? p.reduce((a, b) => a + b, 0) / p.length : null; }
    const need = st.format === 'average' ? Math.max(0, (+st.minRounds || 1) - n) : st.format === 'total' && st.bestN > 0 ? Math.max(0, st.bestN - n) : 0;
    const low = mine.length ? Math.min(...mine.map(x => gross ? x.gross : x.net).filter(v => v != null)) : null;
    return { ...m, rounds: n, counted, score, need, low: isFinite(low) ? low : null };
  });
  const hi = st.format === 'points' || st.format === 'stableford';
  out.sort((a, b) => (a.need > 0) - (b.need > 0) || (a.score == null) - (b.score == null) || (hi ? b.score - a.score : a.score - b.score) || b.rounds - a.rounds || String(a.display_name).localeCompare(String(b.display_name)));
  let place = 0; out.forEach((x, i) => { x.place = x.need > 0 || x.score == null ? null : i && out[i - 1].score === x.score && out[i - 1].place ? out[i - 1].place : (place = i + 1); });
  return out;
}
const leagueScoreText = (L, x) => { const f = lset(L).format; return x.score == null ? '–' : f === 'average' ? x.score.toFixed(1) : String(x.score); };
const leagueRuleText = L => { const st = lset(L), f = LEAGUE_FORMATS[st.format] || LEAGUE_FORMATS.points;
  return `${f.name}, ${st.basis === 'gross' ? 'gross' : 'net'} scores${st.format === 'points' ? ` · points ${st.points.join('-')}${+st.showUp ? ` +${st.showUp} for playing` : ''}` : ''}${st.bestN > 0 ? ` · best ${st.bestN} round${st.bestN === 1 ? '' : 's'} count` : ''}${st.format === 'average' ? ` · ${st.minRounds || 1}+ rounds to qualify` : ''} · ${st.holes === 9 ? '9' : '18'}-hole rounds`; };
function leagueForm(L) {
  const st = lg.form || (L ? { ...lset(L), name: L.name } : leagueDefaults()), f = st.format;
  return `<form id="leagueForm" class="grid2" data-id="${L ? esc(L.id) : ''}">
    <label class="f" style="grid-column:1/-1">League name<input id="lgName" maxlength="40" value="${esc(st.name || '')}" placeholder="e.g. Sunday Morning League" required></label>
    <fieldset class="lgfmt" style="grid-column:1/-1"><legend>How it's scored</legend>${Object.entries(LEAGUE_FORMATS).map(([k, F]) => `<label class="lgopt ${f === k ? 'on' : ''}"><input type="radio" name="lgFormat" value="${k}" ${f === k ? 'checked' : ''}><b>${F.name}</b><span>${F.blurb}</span></label>`).join('')}</fieldset>
    <label class="f">Scores<select id="lgBasis"><option value="net" ${st.basis !== 'gross' ? 'selected' : ''}>Net (full course handicap)</option><option value="gross" ${st.basis === 'gross' ? 'selected' : ''}>Gross</option></select></label>
    <label class="f">Round length<select id="lgHoles"><option value="18" ${+st.holes !== 9 ? 'selected' : ''}>18 holes</option><option value="9" ${+st.holes === 9 ? 'selected' : ''}>9 holes (weeknight league)</option></select></label>
    <label class="f">Rounds that count<select id="lgBest">${[0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20].map(n => `<option value="${n}" ${+st.bestN === n ? 'selected' : ''}>${n ? `Best ${n}` : 'Every round'}</option>`).join('')}</select></label>
    ${f === 'points' ? `<label class="f">Points for 1st, 2nd, 3rd…<input id="lgPoints" value="${esc(st.points.join(', '))}" inputmode="numeric" placeholder="10, 8, 6, 5, 4, 3, 2, 1"></label>
      <label class="f">Bonus for playing<input id="lgShow" type="number" min="0" max="20" value="${+st.showUp || 0}"></label>` : ''}
    ${f === 'average' ? `<label class="f">Rounds to qualify<input id="lgMin" type="number" min="1" max="30" value="${+st.minRounds || 1}"></label>` : ''}
    <div class="row" style="grid-column:1/-1">${L ? '<button type="button" data-act="lgEditCancel">Cancel</button>' : '<button type="button" data-act="lgCreateCancel">Cancel</button>'}<button class="pri end" type="submit">${L ? 'Save Scoring' : 'Create League'}</button></div>
  </form>`;
}
function readLeagueForm() {
  const f = document.querySelector('input[name=lgFormat]:checked')?.value || 'points';
  const pts = ($('#lgPoints')?.value || '').split(/[\s,]+/).map(Number).filter(n => isFinite(n) && n >= 0).slice(0, 30);
  return { name: ($('#lgName')?.value || '').trim().slice(0, 40), format: f, basis: $('#lgBasis')?.value === 'gross' ? 'gross' : 'net',
    bestN: Math.max(0, +($('#lgBest')?.value || 0)), points: pts.length ? pts : leagueDefaults().points,
    showUp: Math.max(0, Math.min(20, +($('#lgShow')?.value || 0))), minRounds: Math.max(1, Math.min(30, +($('#lgMin')?.value || 1))), holes: $('#lgHoles')?.value === '9' ? 9 : 18 };
}
async function leagueAction(kind, d = {}) {
  const sb = cloud.sb, uid = cloud.user?.id; if (!sb || !uid) return;
  lg.msg = ''; let r = { error: null };
  if (kind === 'save') {
    const v = readLeagueForm(), { name, ...settings } = v;
    if (!name) { lg.msg = 'Give the league a name.'; return render(); }
    if (d.id) { r = await sb.from('leagues').update({ name, settings }).eq('id', d.id); if (!r.error) { lg.editing = false; lg.form = null; lg.msg = 'Scoring saved.'; } }
    else { r = await sb.rpc('league_create', { lname: name, lsettings: settings }); if (!r.error) { lg.creating = false; lg.form = null; lg.open = r.data; location.hash = '#leagues/' + r.data; } }
  }
  else if (kind === 'invite') { r = await sb.rpc('league_invite', { lid: d.l, friend: d.f }); if (!r.error) lg.msg = 'Invite sent.'; }
  else if (kind === 'accept') r = await sb.from('league_members').update({ status: 'joined' }).eq('league_id', d.l).eq('user_id', uid);
  else if (kind === 'leave') { r = await sb.from('league_members').delete().eq('league_id', d.l).eq('user_id', uid); if (!r.error && location.hash.startsWith('#leagues/')) location.hash = '#leagues'; }
  else if (kind === 'remove') r = await sb.from('league_members').delete().eq('league_id', d.l).eq('user_id', d.u);
  else if (kind === 'delete') { r = await sb.from('leagues').delete().eq('id', d.l); if (!r.error) location.hash = '#leagues'; }
  else if (kind === 'unscore') r = await sb.from('league_scores').delete().eq('id', d.s);
  else if (kind === 'fix') {
    const n = id => { const v = $('#' + id)?.value; return v === '' || v == null ? null : Math.round(+v); }, L = (social.leagues || []).find(x => x.scores.some(y => y.id === d.s)), st = L ? lset(L) : {};
    const row = { gross: n('fxGross'), net: n('fxNet') };
    if ($('#fxPts')) row[st.basis === 'gross' ? 'gross_points' : 'points'] = n('fxPts');
    if (row.gross == null || row.gross < 1) { lg.msg = 'Enter a gross score.'; return render(); }
    r = await sb.from('league_scores').update(row).eq('id', d.s); if (!r.error) { lg.fix = null; lg.msg = 'Score fixed.'; } }
  else if (kind === 'newLink') { r = await sb.rpc('league_new_link', { lid: d.l }); if (!r.error) lg.msg = 'New link made. The old one no longer works.'; }
  else if (kind === 'join') { r = await sb.rpc('join_league_by_code', { code: d.code }); if (!r.error) lg.msg = `You're in ${r.data}.`; }
  if (r.error) { console.error(r.error); lg.msg = /friend|commissioner|full|valid|name/i.test(r.error.message) ? r.error.message : "Couldn't do that. Check your connection and try again."; }
  await loadLeagues(uid); render();
}
// Fresh standings whenever Leagues opens or a league score lands (others post from their own rounds)
async function refreshLeagues() { if (!cloud.sb || !cloud.user) return; await loadLeagues(cloud.user.id); if (route() === 'leagues' || route() === 'round') bgRender(); }
async function shareLeague(btn, L) {
  await shareOrCopy(btn, 'Join ' + L.name, `Join our golf league "${L.name}" on Strokes. Leaderboard, scores and standings all in one place: ${appUrl()}?league=${L.invite_code}`, 'Link copied. Paste it in a text');
}
// After a round marked for a league: one score row per league member who played (18-hole gross, net, Stableford)
async function postLeagueScores(lid, entry, c) {
  const L = (social.leagues || []).find(x => x.id === lid); if (!L || !cloud.user) return;
  const r = R(), joined = new Set(L.members.filter(m => m.status === 'joined').map(m => m.id));
  const rows = c.ids.map(i => {
    const acct = i === S.meId ? cloud.user.id : P(i)?.friendId; if (!acct || !joined.has(acct)) return null;
    const holes = HOLES.filter(h => c.done(h)), g = holes.reduce((a, h) => a + gross(i, h), 0), ch = courseHcp(P(i).index, teeOf(i), r.pars);
    const pts = (h, strokes) => Math.max(0, 2 + r.pars[h] - (gross(i, h) - strokes));
    return { league_id: lid, user_id: acct, round_ref: entry.liveId || entry.id, played_on: entry.date, course: (entry.course || '').slice(0, 80), holes: holes.length,
      gross: g, net: holes.length >= 18 ? g - ch : holes.length === 9 ? g - Math.round(ch / 2) : null, course_hcp: holes.length === 9 ? Math.round(ch / 2) : ch, posted_by: cloud.user.id,
      points: holes.reduce((a, h) => a + pts(h, strokesOn(ch, r.si[h])), 0), gross_points: holes.reduce((a, h) => a + pts(h, 0), 0) };
  }).filter(Boolean);
  if (!rows.length) return;
  const { error } = await cloud.sb.from('league_scores').upsert(rows, { onConflict: 'league_id,user_id,round_ref' });
  if (error) console.error(error); else { entry.league = { id: lid, name: L.name, n: rows.length }; S.updatedAt = Date.now(); save(); loadLeagues(cloud.user.id); }
}
function viewLeagues() {
  if (!cloud.user && store.get('strokes-league')) { setTimeout(() => { location.hash = '#account'; }, 0); return ''; }
  if (!cloud.user) return `<section class="card wizhead"><h1>Leagues</h1></section><section class="card"><h2>Run Your Own League</h2>
    <p class="hint">Set up a season with your regulars: pick how it's scored, invite everyone, and the leaderboard updates every time a league round finishes.</p>
    <a class="btn pri" href="#account">Sign In to Start a League</a></section>`;
  if (social.leaguesMissing) return `<section class="card"><h2>Leagues</h2><p class="hint">Leagues are being switched on. Check back in a minute.</p></section>`;
  const id = routeArg(), L = id && (social.leagues || []).find(x => x.id === id);
  if (id && L && L.mine === 'joined') return viewLeague(L);
  const mine = (social.leagues || []).filter(x => x.mine === 'joined'), inv = (social.leagues || []).filter(x => x.mine === 'invited');
  const msg = lg.msg ? `<p class="${/^Couldn|valid|only|full/i.test(lg.msg) ? 'warn' : 'hint'}">${esc(lg.msg)}</p>` : '';
  const myRow = L2 => { const b = leagueBoard(L2), me = b.find(x => x.id === cloud.user.id), lead = b.find(x => x.place === 1);
    return `<li><a class="lgrow" href="#leagues/${esc(L2.id)}"><div><b>${esc(L2.name)}</b><div class="sub">${esc(LEAGUE_FORMATS[lset(L2).format]?.short || '')} · ${b.length} player${b.length === 1 ? '' : 's'} · ${L2.scores.filter(x => lgCounts(L2, x)).length} scores${lead && lead.score != null ? ` · Leader: ${esc(lead.display_name)}` : ''}</div></div>
      <div class="lgme">${me?.place ? `<b>${ordinal(me.place)}</b><span>${esc(leagueScoreText(L2, me))} ${esc(LEAGUE_FORMATS[lset(L2).format]?.short.toLowerCase() || '')}</span>` : '<span class="hint" style="margin:0">No rounds yet</span>'}</div></a>
      <div class="row lgplay"><button class="pri small" data-act="lgPlay" data-l="${esc(L2.id)}" ${isStarted() ? 'disabled title="Finish the round in progress first"' : ''}>Play a League Round</button></div></li>`; };
  return `<section class="card wizhead"><a class="btn ghost small" href="#social">← Social</a><h1 style="margin-top:10px">Leagues</h1><p class="hint" style="margin:4px 0 0">Season rounds with your regulars. Pick a league and tap Play a League Round; the leaderboard updates when the round is done.</p></section>
  ${inv.length ? `<section class="card"><h2>Invites</h2><ul class="list">${inv.map(x => `<li><div><b>${esc(x.name)}</b><div class="sub">${esc(leagueRuleText(x))}</div></div>
    <div class="row"><button class="pri small" data-act="lgAccept" data-l="${esc(x.id)}">Join</button><button class="linkish" data-act="lgLeave" data-l="${esc(x.id)}">Decline</button></div></li>`).join('')}</ul></section>` : ''}
  <section class="card"><div class="row"><h2 style="margin:0">Your Leagues</h2>${lg.creating ? '' : '<button class="pri end" data-act="lgCreate">Start a League</button>'}</div>${msg}
    ${lg.creating ? `<div style="margin-top:12px">${leagueForm(null)}</div>` : ''}
    ${mine.length ? `<ul class="list lglist">${mine.map(myRow).join('')}</ul>` : lg.creating ? '' : '<p class="hint" style="margin-top:10px">No leagues yet. Start one and invite your group, or open a league link a friend sent you.</p>'}</section>`;
}
const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
function viewLeague(L) {
  const st = lset(L), owner = L.owner === cloud.user.id, b = leagueBoard(L), F = LEAGUE_FORMATS[st.format] || LEAGUE_FORMATS.points;
  const msg = lg.msg ? `<p class="${/^Couldn|valid|only|full/i.test(lg.msg) ? 'warn' : 'hint'}">${esc(lg.msg)}</p>` : '';
  const nameOfU = u => L.members.find(m => m.id === u)?.display_name || 'Golfer';
  const canAdd = social.friends.filter(f => !L.members.some(m => m.id === f.id));
  const recent = L.scores.slice(0, 40), byDay = {}; recent.forEach(x => (byDay[x.played_on] ||= []).push(x));
  const fmtD = d => new Date(d + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  const scoreCell = x => st.format === 'stableford' ? `${st.basis === 'gross' ? x.gross_points : x.points} pts` : `${x.gross}${x.net != null ? ` <small>net ${x.net}</small>` : ''}`;
  return `<section class="card wizhead"><a class="btn ghost small" href="#leagues">← League</a><h1 style="margin-top:10px">${esc(L.name)}</h1><p class="hint" style="margin:4px 0 0">${esc(leagueRuleText(L))}</p></section>
  <section class="card"><div class="row"><h2 style="margin:0">Leaderboard</h2><span class="chip end">${b.filter(x => x.rounds).length} of ${b.length} have played</span></div>${msg}
    ${b.length ? `<ol class="lboard lgboard"><li class="lghead" aria-hidden="true"><span></span><span>Player</span><span>Rds</span><span>${esc(F.short)}</span></li>${b.map(x => `<li class="${x.id === cloud.user.id ? 'me' : ''}">
      <span class="lrank">${x.place || '–'}</span><span class="lname"><a class="plink" href="#player/${x.id === cloud.user.id ? 'me' : esc(x.id)}">${esc(x.display_name || 'Golfer')}</a>${x.id === cloud.user.id ? ' <small>You</small>' : ''}${x.need ? `<small>${x.need} more to qualify</small>` : x.low != null ? `<small>low ${x.low}</small>` : ''}</span>
      <span class="lrds">${x.rounds}${st.bestN > 0 && x.rounds > x.counted ? `<small>${x.counted} count</small>` : ''}</span><span class="lidx">${esc(leagueScoreText(L, x))}</span></li>`).join('')}</ol>` : ''}
    <div class="row" style="margin-top:12px"><button class="pri" data-act="lgPlay" data-l="${esc(L.id)}" ${isStarted() ? 'disabled title="Finish the round in progress first"' : ''}>Play a League Round</button>${isApp() ? `<a class="btn" href="#chat/L:${esc(L.id)}">League Chat${(chat.threads || []).find(x => x.thread === 'L:' + L.id)?.unread ? ` (${chat.threads.find(x => x.thread === 'L:' + L.id).unread})` : ''}</a>` : ''}</div><p class="hint" style="margin:8px 0 0">Scores post to the leaderboard when you finish the round.</p></section>
  <section class="card"><h2>League Rounds</h2>${Object.keys(byDay).length ? Object.entries(byDay).map(([d, xs]) => `<div class="lgday"><h3>${esc(fmtD(d))}<small>${esc([...new Set(xs.map(x => x.course))].join(', '))}</small></h3>
    <ul class="list">${[...xs].sort((a, b) => (st.format === 'stableford' ? (b.points ?? 0) - (a.points ?? 0) : (a[st.basis] ?? 999) - (b[st.basis] ?? 999))).map(x => lg.fix === x.id ? `<li class="lgfix"><form id="lgFixForm" data-s="${esc(x.id)}" class="row"><b style="flex:1 1 120px">${esc(nameOfU(x.user_id))}</b>
        <label class="f">Gross<input id="fxGross" type="number" min="1" max="200" value="${x.gross ?? ''}"></label><label class="f">Net<input id="fxNet" type="number" min="-20" max="200" value="${x.net ?? ''}"></label>
        ${st.format === 'stableford' ? `<label class="f">Points<input id="fxPts" type="number" min="0" max="108" value="${(st.basis === 'gross' ? x.gross_points : x.points) ?? ''}"></label>` : ''}
        <button class="pri" type="submit">Save</button><button type="button" class="linkish" data-act="lgFixCancel">Cancel</button></form></li>`
      : `<li><div><b>${esc(nameOfU(x.user_id))}</b>${!lgCounts(L, x) ? `<div class="sub">${x.holes} holes: doesn't count in a ${st.holes === 9 ? '9' : '18'}-hole league</div>` : ''}</div>
      <div class="row end"><span class="lgsc">${scoreCell(x)}</span>${owner || x.posted_by === cloud.user.id ? `<button class="linkish" data-act="lgFix" data-s="${esc(x.id)}">Fix</button>` : ''}${owner || x.posted_by === cloud.user.id || x.user_id === cloud.user.id ? `<button class="linkish" data-act="lgUnscore" data-s="${esc(x.id)}" data-n="${esc(nameOfU(x.user_id))}">Remove</button>` : ''}</div></li>`).join('')}</ul></div>`).join('') : '<p class="hint">No league rounds yet.</p>'}</section>
  <section class="card"><div class="row"><h2 style="margin:0">Members</h2><span class="chip">${L.members.filter(m => m.status === 'joined').length}</span>
    <button class="end" data-act="lgShare" data-l="${esc(L.id)}">Share League Link</button></div>
    <ul class="list">${L.members.map(m => `<li><div><a class="plink" href="#player/${m.id === cloud.user.id ? 'me' : esc(m.id)}"><b>${esc(m.display_name || 'Golfer')}</b></a>${m.id === L.owner ? ' <span class="chip">Commissioner</span>' : ''}${m.status === 'invited' ? ' <span class="chip">Invited</span>' : ''}
      <div class="sub">${m.username ? '@' + esc(m.username) + ' · ' : ''}Index ${esc(showIdx(m.handicap_index == null ? null : +m.handicap_index))}</div></div>
      ${owner && m.id !== cloud.user.id ? `<button class="linkish" data-act="lgRemove" data-l="${esc(L.id)}" data-u="${esc(m.id)}" data-n="${esc(m.display_name || 'this player')}">Remove</button>` : ''}</li>`).join('')}</ul>
    ${owner && canAdd.length ? `<div class="row" style="margin-top:10px"><select id="lgAddPick" aria-label="Invite a friend" style="flex:1 1 180px;width:auto">${canAdd.map(f => `<option value="${esc(f.id)}">${esc(f.display_name || f.username)}</option>`).join('')}</select><button class="pri" data-act="lgInvite" data-l="${esc(L.id)}">Invite Friend</button></div>` : ''}
    ${owner ? '' : '<p class="hint" style="margin:10px 0 0">Know someone who should join? Send them the league link.</p>'}</section>
  <section class="card"><h2>${owner ? 'Commissioner Tools' : 'League'}</h2>
    ${owner ? (lg.editing ? leagueForm(L) : `<div class="row"><button data-act="lgEdit">Change Scoring</button><button data-act="lgNewLink" data-l="${esc(L.id)}">Reset League Link</button><button class="danger end" data-act="lgDelete" data-l="${esc(L.id)}" data-n="${esc(L.name)}">Delete League</button></div>`)
      : `<div class="row"><button class="danger" data-act="lgLeaveConfirm" data-l="${esc(L.id)}" data-n="${esc(L.name)}">Leave League</button></div>`}</section>`;
}
/* ---------- Player profile: who they are and the rounds they've shared ---------- */
const pp = { id: null, rows: null, err: '' };
async function loadPlayerRounds(id) {
  pp.id = id; pp.rows = null; pp.err = '';
  const { data, error } = await cloud.sb.from('posts').select('id, played_on, course, score, summary').eq('user_id', id).order('played_on', { ascending: false }).limit(100);
  if (pp.id !== id) return;
  pp.rows = error ? [] : (data || []); pp.err = error ? "Couldn't load their rounds. Check your connection and try again." : '';
  bgRender();
}
// One shape for your own history and a friend's posts: date, course, score, holes, games, money
function playerRounds(id) {
  if (id === 'me') return (S.rounds || []).map(e => { const me = e.players.find(p => p.id === S.meId) || {}; return { date: e.date, course: e.course, score: me.gross ?? null, holes: e.holes, games: e.games || [], money: me.money ?? null }; });
  return (pp.rows || []).map(r => { const sm = r.summary || {}, me = (sm.players || []).find(p => p.me) || {}; return { date: r.played_on, course: r.course, score: r.score, holes: sm.holes || 18, games: sm.games || [], money: me.money ?? null }; });
}
function viewPlayer() {
  let id = routeArg() || 'me'; if (id === cloud.user?.id) id = 'me';
  const pf = prof(), f = social.friends.find(x => x.id === id), gm = (social.groups || []).flatMap(g => g.members).find(m => m.id === id && m.status === 'joined');
  const who = id === 'me' ? { name: pf.name || 'You', username: pf.username, index: pf.index, ghin: pf.ghin }
    : f ? { name: f.display_name, username: f.username, index: f.handicap_index == null ? null : +f.handicap_index, ghin: f.ghin }
    : gm ? { name: gm.display_name, username: gm.username, index: gm.handicap_index == null ? null : +gm.handicap_index, ghin: gm.ghin } : null;
  const back = id === 'me' ? '' : `<a class="btn ghost small" href="#social">← Back</a>`;
  if (!who) return `<section class="card">${back}<h2 style="margin-top:12px">Profile Not Available</h2><p class="hint">You can see a golfer's profile once you're friends or in the same group.</p></section>`;
  if (id !== 'me' && f && pp.id !== id) { if (cloud.sb) loadPlayerRounds(id); }
  const canSee = id === 'me' || !!f, loading = canSee && id !== 'me' && pp.rows == null;
  const rows = canSee ? playerRounds(id) : [], full = rows.filter(r => r.holes >= 18 && r.score != null);
  const avg = full.length ? full.reduce((a, r) => a + r.score, 0) / full.length : null, best = full.length ? full.reduce((a, r) => r.score < a.score ? r : a) : null;
  const tally = xs => Object.entries(xs.reduce((m, x) => (m[x] = (m[x] || 0) + 1, m), {})).sort((a, b) => b[1] - a[1]);
  const courses = tally(rows.map(r => r.course).filter(Boolean)), games = tally(rows.flatMap(r => r.games.map(canonGame)));
  const money = rows.reduce((a, r) => a + (r.money || 0), 0), last5 = full.slice(0, 5);
  const stat = (v, l) => `<div class="pstat"><b>${v}</b><span>${l}</span></div>`;
  const bars = (list, unit) => list.length ? `<ul class="pbars">${list.slice(0, 5).map(([k, n]) => `<li><span>${esc(k)}</span><span class="pbar"><i style="width:${Math.round(n / list[0][1] * 100)}%"></i></span><b>${n}</b></li>`).join('')}</ul>` : `<p class="hint">No ${unit} yet.</p>`;
  const date = d => { const x = new Date(d + 'T12:00'); return isNaN(x) ? d : x.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: x.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' }); };
  return `<section class="card phead">${back}
    <div class="prow1"><span class="mono big" aria-hidden="true">${esc((who.name || '?')[0].toUpperCase())}</span>
      <div><h1>${esc(who.name || 'Golfer')}</h1>${who.username ? `<p class="hint" style="margin:0">@${esc(who.username)}</p>` : ''}</div>
      <div class="pidx"><b>${esc(showIdx(who.index))}</b><span>GHIN index</span></div></div>
    <div class="row" style="margin-top:10px">${who.ghin ? `<button class="ghost small" data-act="checkGhin" data-g="${esc(who.ghin)}">Check on GHIN</button>` : ''}
      ${id === 'me' ? '<a class="btn ghost small" href="#account">Edit Profile</a>' : f ? `<button class="pri small" data-act="frToRound" data-id="${esc(id)}">Add to Round</button>${isApp() ? `<a class="btn small" href="#chat/${esc(dmThread(id))}">Message</a>` : ''}` : `<button class="pri small" data-act="frRequest" data-id="${esc(id)}">Add Friend</button>`}</div></section>
  ${!canSee ? '<section class="card"><p class="hint" style="margin:0">Become friends to see their rounds, courses and games.</p></section>'
    : loading ? '<section class="card"><p class="hint" style="margin:0">Loading rounds…</p></section>'
    : !rows.length ? `<section class="card"><p class="hint" style="margin:0">${pp.err ? esc(pp.err) : id === 'me' ? 'Finish a round and your stats show up here.' : 'No shared rounds yet. Rounds show here when they finish one with sharing on.'}</p></section>`
    : `<section class="card"><h2>Stats</h2><div class="pstats">
      ${stat(rows.length, rows.length === 1 ? 'round' : 'rounds')}${stat(avg == null ? '–' : avg.toFixed(1), 'scoring average')}${stat(best ? best.score : '–', best ? 'best · ' + esc(best.course) : 'best round')}${stat(last5.length ? (last5.reduce((a, r) => a + r.score, 0) / last5.length).toFixed(1) : '–', 'last 5 average')}
      ${stat(`<span class="${cls(money)}">${money > 0.004 ? '+' : money < -0.004 ? '−' : ''}${usd(Math.abs(money))}</span>`, 'games money')}</div></section>
    <section class="card"><h2>Favorite Games</h2>${bars(games, 'games')}</section>
    <section class="card"><h2>Courses</h2>${bars(courses, 'courses')}</section>
    <section class="card"><h2>Recent Rounds</h2><ul class="list">${rows.slice(0, 15).map(r => `<li><div><b>${esc(r.course || 'Round')}</b>
      <div class="sub">${esc(date(r.date))}${r.holes < 18 ? ` · ${r.holes} holes` : ''}${r.games.length ? ' · ' + esc(r.games.join(', ')) : ''}</div></div>
      <div style="text-align:right"><div class="val">${r.score ?? '–'}</div>${r.money != null ? `<div class="sub ${cls(r.money)}">${r.money > 0.004 ? '+' : r.money < -0.004 ? '−' : ''}${usd(Math.abs(r.money))}</div>` : ''}</div></li>`).join('')}</ul></section>`}`;
}
/* ---------- Game Guide: every game, what kind it is, how many players, how it works ---------- */
// Favorites: games and courses you star, saved with the rest of your data (and synced when signed in)
const isFav = (kind, id) => (S[kind] || []).includes(id);
function toggleFav(kind, id) { S[kind] = isFav(kind, id) ? S[kind].filter(x => x !== id) : [id, ...(S[kind] || [])].slice(0, 50); S.updatedAt = Date.now(); save(); }
const favBtn = (kind, id, name) => { const on = isFav(kind, id); return `<button type="button" class="favbtn ${on ? 'on' : ''}" data-act="fav" data-kind="${kind}" data-id="${esc(id)}" aria-pressed="${on}" aria-label="${on ? 'Remove ' + esc(name) + ' from favorites' : 'Add ' + esc(name) + ' to favorites'}"><span aria-hidden="true">${on ? '★' : '☆'}</span>${on ? 'Favorite' : 'Favorite'}</button>`; };
function gameKind(G) { return G.teams || G.team ? 'Team' : G.min === 2 && G.max === 2 ? 'Head to Head' : 'Individual'; }
function gamePlayers(G) { return G.min === G.max ? `Exactly ${G.min} players` : `${G.min}–${G.max} players`; }
function gameTeams(G) { return G.teams === 'pairs' ? 'Two teams of 2' : G.teams === 'any' ? '2 to 4 teams, any size' : G.team ? 'Teams' : 'Every player for themselves'; }
// Discover: every game and course in one place, with your favorites up top
const disc = { q: '', results: [], msg: '', busy: false, show: 'courses', near: null, areaMsg: '', editArea: false, allNear: false };
async function discoverSearch() {
  disc.q = ($('#dq')?.value || '').trim(); disc.results = [];
  if (disc.q.length < 2) { disc.msg = 'Type at least 2 letters.'; return render(); }
  disc.msg = 'Searching…'; render();
  try { const res = await fetch('api/search?q=' + encodeURIComponent(disc.q)), data = await res.json(); if (!res.ok) throw new Error(data.error);
    disc.results = data.courses || []; disc.msg = disc.results.length ? '' : 'No courses found. Try fewer words.'; }
  catch (e) { disc.msg = e.message || 'Course search only works on the Strokes website.'; }
  render();
}
async function discoverSave(id) {
  disc.msg = 'Loading course…'; render();
  try { const c = await fetchCourse(id); delete c.siOk; if (!isFav('favCourses', c.id)) S.favCourses = [c.id, ...(S.favCourses || [])].slice(0, 50);
    disc.results = disc.results.filter(x => x.id !== id); disc.msg = `Saved ${c.name} to your favorites.`; S.updatedAt = Date.now(); save(); }
  catch (e) { disc.msg = e.message || 'Could not load that course.'; }
  render();
}
function courseRow(c) {
  const yds = c.tees.map(t => t.yards).filter(Boolean), range = yds.length ? `${Math.min(...yds).toLocaleString()}–${Math.max(...yds).toLocaleString()} yds` : '';
  return `<li class="crow"><div><a class="plink" href="#course/${esc(encodeURIComponent(c.id))}"><b>${esc(c.name)}</b></a><div class="sub">${esc([c.city !== 'My courses' ? c.city : '', `${c.tees.length} tee${c.tees.length === 1 ? '' : 's'}`, range, `par ${sum(c.par || [])}`].filter(Boolean).join(' · '))}</div></div>
    <div class="row end">${favBtn('favCourses', c.id, c.name)}<button class="small" data-act="playCourse" data-id="${esc(c.id)}" ${isStarted() ? 'disabled title="Finish the round in progress first"' : ''}>Play Here</button></div></li>`;
}
/* ---------- Courses: profiles, records, a course near you, friends' recent rounds ---------- */
const normName = n => String(n || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const cinfo = {};                       // course id → full course from the course database (contact info, booking link)
function courseById(id) {
  if (!id) return null;
  if (id.startsWith('name:')) { const n = normName(id.slice(5)); return allCourses().find(c => normName(c.name) === n) || (cinfo[id]?.course ? { ...cinfo[id].course, id, ogaId: cinfo[id].course.id } : { id, name: id.slice(5), city: '', par: [], si: [], tees: [], byName: true }); }
  return findCourse(id) || cinfo[id]?.course || null;
}
// Load contact details once per course: straight from the database for OpenGolfAPI courses, by name search for the built-in list
async function loadCourseInfo(id) {
  if (cinfo[id]?.state) return; cinfo[id] = { state: 'loading', course: cinfo[id]?.course };
  try {
    let oid = id.startsWith('oga-') ? id.slice(4) : null;
    if (!oid) { const c = courseById(id); if (!c) throw new Error('none');
      const res = await fetch('api/search?q=' + encodeURIComponent(c.name.replace(/[–—-].*$/, '').trim())), data = await res.json();
      const city = normName(String(c.city || '').split(',')[0]);
      const cs = data.courses || [], hit = cs.find(x => normName(x.name) === normName(c.name)) || cs.find(x => sameCourse(x.name, c.name) && (!city || normName(x.city) === city)) || cs.find(x => sameCourse(x.name, c.name));
      oid = hit?.id; }
    if (!oid) throw new Error('none');
    const res = await fetch('api/course?id=' + encodeURIComponent(oid)), c = await res.json(); if (!res.ok) throw new Error(c.error);
    cinfo[id] = { state: 'ok', course: id.startsWith('oga-') || id.startsWith('name:') ? c : cinfo[id].course, info: c.info || {}, lat: c.lat, lon: c.lon };
  } catch (e) { cinfo[id] = { state: 'none', course: cinfo[id]?.course }; }
  if (route() === 'course' || route() === 'discover') render();
}
const infoOf = c => (c && (c.info || cinfo[c.id]?.info)) || {};
const bookLink = (c, info) => info.booking || info.website || `https://www.google.com/search?q=${encodeURIComponent(c.name + ' ' + (c.city || '') + ' tee times')}`;
// Every round at this course that you can see: yours, plus the ones friends posted
function courseRounds(c) {
  const n = normName(c.name), same = (id, name) => (id && id === c.id) || (name && normName(name) === n);
  const mine = (S.rounds || []).filter(e => same(e.courseId, e.course)).map(e => ({ who: 'You', me: true, date: e.date, holes: e.holes, games: e.games || [], tee: e.tee || null, hs: e.holeStats || [],
    players: e.players.map(p => ({ name: p.name, gross: p.gross, net: p.net, birdies: p.birdies, money: p.money, me: p.id === S.meId })) }));
  const fr = (social.posts || []).filter(p => p.user_id !== cloud.user?.id && same(p.summary?.courseId, p.course)).map(p => ({ who: nameOf(p.user_id) || 'A friend', date: p.played_on, holes: p.summary?.holes, games: p.summary?.games || [],
    tee: p.summary?.tee || null, hs: p.summary?.holeStats || [], players: (p.summary?.players || []).map(x => ({ ...x, me: false })) }));
  return [...mine, ...fr].sort((a, b) => String(b.date).localeCompare(String(a.date)));
}
function courseRecords(c) {
  const rs = courseRounds(c), full = rs.filter(r => (r.holes ?? 18) >= 18);
  const scores = full.flatMap(r => r.players.filter(p => p.gross > 0).map(p => ({ ...p, date: r.date })));
  const best = [...scores].sort((a, b) => a.gross - b.gross);
  const myBest = best.find(p => p.me) || null;
  const seen = new Set(), board = best.filter(p => { const k = normName(p.name); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 5);
  const birdies = rs.flatMap(r => r.players.filter(p => p.birdies > 0).map(p => ({ ...p, date: r.date }))).sort((a, b) => b.birdies - a.birdies)[0] || null;
  const holes = HOLES.map(h => { const xs = rs.flatMap(r => r.hs.filter(x => x.h === h).map(x => ({ ...x, date: r.date })));
    const ld = xs.filter(x => x.k === 'ld').sort((a, b) => b.v - a.v)[0], ctp = xs.filter(x => x.k === 'ctp').sort((a, b) => a.v - b.v)[0]; return { ld, ctp }; });
  return { rounds: rs, myBest, board, birdies, holes, myCount: rs.filter(r => r.me).length };
}
const rDay = d => d ? new Date(String(d).slice(0, 10) + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '';
// Every tee box: length, rating and slope, and the course handicap your index gets from each
function teeGrid(c) {
  const tees = (c.tees || []).filter(t => t.rating && t.slope); if (!tees.length || !c.par?.length) return '';
  const idx = prof().index ?? P(S.meId)?.index, has = idx != null && idx !== '' && isFinite(+idx), par = sum(c.par);
  return `<section class="card"><h2>Tees</h2><p class="hint" style="margin:0 0 8px">${has ? `Your course handicap from each tee, from your ${esc(showIdx(+idx))} index.` : 'Add your handicap index on <a href="#account">Profile</a> to see your course handicap from each tee.'}</p>
    <div class="tscroll"><table class="tgrid"><thead><tr><th scope="col">Tee</th><th scope="col">Yards</th><th scope="col">Rating / Slope</th>${has ? '<th scope="col">You Get</th>' : ''}</tr></thead>
    <tbody>${tees.map(t => { const ch = has ? courseHcp(+idx, t, c.par) : null;
      return `<tr><th scope="row">${esc(String(t.name).replace(/\s*\(([MW])\)$/, (m, g) => g === 'W' ? ' (W)' : ''))}</th><td>${t.yards ? t.yards.toLocaleString() : '–'}</td><td>${t.rating} / ${t.slope}</td>${has ? `<td><b>${ch < 0 ? '+' + Math.abs(ch) : ch}</b><small>shoot ${par + ch} for net par</small></td>` : ''}</tr>`; }).join('')}</tbody></table></div></section>`;
}
function viewCourse() {
  const id = routeArg(), c = courseById(id);
  if (!c && id.startsWith('oga-') && !cinfo[id]) loadCourseInfo(id);
  if (!c) return `<section class="card"><a class="linkish" href="#discover">← Discover</a><h1 style="margin:8px 0 0">${cinfo[id]?.state === 'none' ? 'Course Not Found' : 'Loading Course…'}</h1></section>`;
  if (!c.info && !cinfo[c.id]) loadCourseInfo(c.id);
  const info = infoOf(c), rec = courseRecords(c), savedC = findCourse(c.id) || findCourse(c.ogaId), saved = !!savedC, started = isStarted(), ogaUuid = id.startsWith('oga-') ? id.slice(4) : c.ogaId ? c.ogaId.slice(4) : null;
  const yds = (c.tees || []).map(t => t.yards).filter(Boolean), back = (c.tees || [])[0];
  const facts = [c.city, info.type, c.par?.length ? `Par ${sum(c.par)}` : '', yds.length ? (Math.min(...yds) === Math.max(...yds) ? `${yds[0].toLocaleString()} yds` : `${Math.min(...yds).toLocaleString()}–${Math.max(...yds).toLocaleString()} yds`) : '', info.year ? `Opened ${info.year}` : '', info.architect ? `Designed by ${info.architect}` : ''].filter(Boolean);
  const tel = info.phone ? info.phone.replace(/[^\d+]/g, '') : '';
  const who = p => `${esc(p.me ? 'You' : p.name)}`;
  return `<section class="card chead">
    <a class="linkish" href="#discover">← Discover</a>
    <div class="row" style="align-items:flex-start;margin-top:6px"><h1 style="margin:0;flex:1 1 220px">${esc(c.name)}</h1>${saved ? favBtn('favCourses', savedC.id, c.name) : ''}</div>
    <p class="hint" style="margin:4px 0 0">${facts.map(esc).join(' · ')}</p>
    ${info.address ? `<p style="margin:8px 0 0">${esc(info.address)}</p>` : ''}
    <div class="row cacts">
      <a class="btn pri" href="${esc(bookLink(c, info))}" target="_blank" rel="noopener">Book a Tee Time</a>
      ${tel ? `<a class="btn" href="tel:${esc(tel)}">Call ${esc(info.phone)}</a>` : ''}
      ${info.website ? `<a class="btn ghost" href="${esc(info.website)}" target="_blank" rel="noopener">Website</a>` : ''}
      ${saved ? `<button class="ghost" data-act="playCourse" data-id="${esc(savedC.id)}" ${started ? 'disabled title="Finish the round in progress first"' : ''}>Play Here</button>`
        : ogaUuid ? `<button class="ghost" data-act="discSave" data-id="${esc(ogaUuid)}">Save Course</button>` : ''}
    </div>
    ${cinfo[c.id]?.state === 'loading' ? '<p class="hint">Looking up contact details…</p>' : ''}
  </section>
  ${teeGrid(c)}
  <section class="card"><h2>Your Rounds Here</h2>
    ${rec.myCount ? `<div class="cstats"><div><b>${rec.myCount}</b><small>round${rec.myCount === 1 ? '' : 's'} played</small></div>
      <div><b>${rec.myBest ? rec.myBest.gross : '–'}</b><small>best score${rec.myBest ? ' · ' + esc(rDay(rec.myBest.date)) : ''}</small></div>
      <div><b>${Math.max(0, ...rec.rounds.filter(r => r.me).flatMap(r => r.players.filter(p => p.me).map(p => p.birdies || 0)))}</b><small>most birdies in a round</small></div></div>`
      : `<p class="hint" style="margin:0">You haven't played here yet. Your best score and birdies show up here after your first round.</p>`}
  </section>
  <section class="card"><h2>Course Records</h2><p class="hint" style="margin:0 0 8px">From your rounds and rounds your friends have played here.</p>
    ${rec.board.length ? `<ol class="crec">${rec.board.map(p => `<li><span>${who(p)}</span><b>${p.gross}</b><small>${esc(rDay(p.date))}</small></li>`).join('')}</ol>
      ${rec.birdies ? `<p style="margin:10px 0 0"><b>Most birdies:</b> ${who(rec.birdies)}, ${rec.birdies.birdies} in one round (${esc(rDay(rec.birdies.date))})</p>` : ''}`
      : '<p class="hint" style="margin:0">No rounds here yet from you or your friends.</p>'}
  </section>
  ${c.par?.length === 18 ? `<section class="card"><h2>Holes</h2><p class="hint" style="margin:0 0 8px">Longest drive on par 4s and 5s, closest to the pin on par 3s. Add them while you score a round.</p>
    <ul class="hlist">${HOLES.map(h => { const p3 = c.par[h] === 3, x = p3 ? rec.holes[h].ctp : rec.holes[h].ld;
      return `<li><span class="hno">${h + 1}</span><span class="hpar">Par ${c.par[h]}${back?.holes ? `<small>${back.holes[h]} yds</small>` : ''}</span>
        <span class="hrec">${x ? `<b>${p3 ? `${x.v} ft` : `${x.v} yds`}</b> ${esc(x.me ? 'You' : x.name)}<small>${p3 ? 'Closest to the pin' : 'Longest drive'} · ${esc(rDay(x.date))}</small>` : `<small>${p3 ? 'No closest to the pin yet' : 'No longest drive yet'}</small>`}</span></li>`; }).join('')}</ul></section>` : ''}
  ${info.website || info.phone ? '' : cinfo[c.id]?.state === 'none' ? '<p class="hint" style="padding:0 6px">No phone or website on file for this course yet.</p>' : ''}`;
}
// Courses near you: your phone's location (kept on this device only) or a town you type, 30-mile radius
const SPONSORED = null;   // a paying course goes here: { name, id (oga-… or built-in), blurb, link }
const courseKey = n => String(n || '').toLowerCase().replace(/golf (course|club|links)|country club|\bgc\b|\bcc\b|the /g, '').replace(/[^a-z0-9]/g, '');
const sameCourse = (a, b) => { const x = courseKey(a), y = courseKey(b); return !!x && !!y && (x === y || (Math.min(x.length, y.length) >= 6 && (x.includes(y) || y.includes(x)))); };
function homeSpot() {
  try { const v = JSON.parse(store.get('strokes-near') || 'null'); if (v && (v.city || isFinite(v.lat))) return v; } catch (_) {}
  const city = S.homeArea || (() => { const n = {}; (S.rounds || []).forEach(e => { const c = courseById(e.courseId) || allCourses().find(x => normName(x.name) === normName(e.course)); const ct = String(c?.city || '').trim(); if (ct && ct !== 'My courses') n[ct] = (n[ct] || 0) + 1; });
    return (Object.entries(n).sort((a, b) => b[1] - a[1])[0] || [])[0] || ''; })();
  return city ? { city, guessed: !S.homeArea } : null;
}
const spotKey = sp => sp ? (sp.city ? 'c:' + sp.city : `g:${sp.lat},${sp.lng}`) : '';
async function loadNear(sp) {
  disc.near = { key: spotKey(sp), state: 'loading', list: [] };
  try { const qs = sp.city ? 'city=' + encodeURIComponent(sp.city) : `lat=${sp.lat}&lng=${sp.lng}`;
    const res = await fetch('api/nearby?' + qs), data = await res.json(); if (!res.ok) throw new Error(data.error);
    const c = data.center, out = new Map(), mi = (a, b) => gpsYards(a, b) / 1760;
    const add = x => { if (!x.name || !isFinite(x.lat) || !isFinite(x.lng) || !c) return; const m = mi([c.lat, c.lng], [x.lat, x.lng]); if (m > 30) return;
      const k = courseKey(x.name), old = out.get(k); if (!old || (!old.id && x.id)) out.set(k, { ...old, ...x, miles: Math.round(m * 10) / 10 }); };
    (data.courses || []).forEach(add);
    // every golf course on the map within 30 miles, asked from this phone
    let mapErr = '';
    if (c) try { const els = await osmQuery(`[out:json][timeout:25];nwr["leisure"="golf_course"](around:48280,${c.lat},${c.lng});out center tags 300;`, `strokes-near:${c.lat},${c.lng}`, 7 * 864e5);
      els.forEach(e => { const t = e.tags || {}; if (/miniature|driving_range/.test(t.golf || '') || /mini|putt|driving range|disc golf|foot ?golf/i.test(t.name || '')) return;
        add({ name: t.name, lat: e.lat ?? e.center?.lat, lng: e.lon ?? e.center?.lon, city: t['addr:city'] || '' }); }); } catch (e) { mapErr = e.message; }
    const list = [...out.values()].sort((a, b) => a.miles - b.miles).slice(0, 60);
    disc.near = { key: spotKey(sp), state: 'ok', list, label: c?.label || sp.city || '', err: list.length ? '' : (data.error || mapErr || 'No courses found within 30 miles.') }; }
  catch (e) { disc.near = { key: spotKey(sp), state: 'err', list: [], err: e.message || 'Nearby courses are unavailable right now.' }; }
  if (route() === 'discover') render();
}
function useMyLocation() {
  if (!navigator.geolocation) { disc.areaMsg = "This browser can't share your location. Type a town instead."; disc.editArea = true; return render(); }
  disc.areaMsg = 'Finding you…'; render();
  navigator.geolocation.getCurrentPosition(p => { const v = { lat: Math.round(p.coords.latitude * 100) / 100, lng: Math.round(p.coords.longitude * 100) / 100 };
    store.set('strokes-near', JSON.stringify(v)); disc.areaMsg = ''; disc.editArea = false; disc.near = null; render(); },
    () => { disc.areaMsg = "Location is off for Strokes. Type a town instead, or allow location in your phone's settings."; disc.editArea = true; render(); }, { timeout: 10000, maximumAge: 36e5 });
}
const nearLink = x => x.id ? `#course/oga-${encodeURIComponent(x.id)}` : `#course/${encodeURIComponent('name:' + x.name)}`;
function miniStandings(sm) {
  const ps = (sm.players || []).filter(x => x.gross > 0).sort((a, b) => a.gross - b.gross); if (!ps.length) return '';
  const lo = ps[0].gross, hi = ps[ps.length - 1].gross;
  return `<ol class="mini">${ps.slice(0, 6).map((x, k) => `<li><span class="mpl">${k + 1}</span><span class="mnm">${esc(short(x.name))}</span>
    <span class="mbar"><i style="width:${hi > lo ? Math.round(100 - 60 * (x.gross - lo) / (hi - lo)) : 100}%"></i></span><b>${x.gross}</b>${x.money ? `<small class="${x.money > 0 ? 'up' : 'down'}">${x.money > 0 ? '+' : '−'}${usd(Math.abs(x.money))}</small>` : '<small></small>'}</li>`).join('')}</ol>`;
}
function nearbyCards() {
  const sp = homeSpot();
  const where = `<section class="card nearbar">${!sp || disc.editArea ? `<h2>Courses Near You</h2><p class="hint" style="margin:0 0 8px">Share your location or type a town to see courses within 30 miles.</p>
      <div class="row"><button class="pri" data-act="nearMe">Use My Location</button></div>
      <form id="areaForm" class="row" style="margin-top:8px"><input id="areaCity" placeholder="Or type a town, like Encinitas, CA" value="${esc(sp?.city || '')}" aria-label="Town" style="flex:1 1 180px;width:auto"><button type="submit">Show Courses</button>${disc.editArea && sp ? '<button type="button" class="linkish" data-act="areaCancel">Cancel</button>' : ''}</form>
      ${disc.areaMsg ? `<p class="hint">${esc(disc.areaMsg)}</p>` : ''}`
    : `<div class="row"><span><b>Near ${esc(disc.near?.label || sp.city || 'you')}</b><small class="hint" style="margin:0;display:block">Within 30 miles${sp.city ? '' : ' of your location'}</small></span><button class="linkish end" data-act="areaEdit">Change</button></div>`}</section>`;
  if (!sp || disc.editArea) return where;
  if (disc.near?.key !== spotKey(sp)) { loadNear(sp); return where + '<section class="card"><p class="hint" style="margin:0">Finding courses near you…</p></section>'; }
  if (disc.near.state === 'loading') return where + '<section class="card"><p class="hint" style="margin:0">Finding courses near you…</p></section>';
  const list = disc.near.list, near = n => list.find(x => sameCourse(x.name, n));
  // 1) Played by friends nearby: friends' rounds at courses inside the radius, latest round's highlights
  const posts = cloud.user ? (social.posts || []).filter(p => p.user_id !== cloud.user.id && p.course && near(p.course)) : [];
  const byCourse = new Map(); posts.forEach(p => { const x = near(p.course), k = courseKey(x.name); if (!byCourse.has(k)) byCourse.set(k, { x, posts: [] }); byCourse.get(k).posts.push(p); });
  const friendsCard = `<section class="card"><h2>Played by Friends Nearby</h2>${byCourse.size ? [...byCourse.values()].slice(0, 6).map(({ x, posts: ps }) => { const p = ps[0], sm = p.summary || {};
      const who = [...new Set(ps.map(q => nameOf(q.user_id) || 'A friend'))];
      const facts = [`${(sm.players || []).length} players`, sm.tee ? `Back tees: ${sm.tee.name}${sm.tee.yards ? ` (${Number(sm.tee.yards).toLocaleString()} yds)` : ''}` : '', (sm.games || []).length ? sm.games.join(', ') : 'No games'].filter(Boolean);
      return `<article class="frnd"><div class="row"><a class="plink" href="${nearLink(x)}"><b>${esc(x.name)}</b></a><small class="end hint" style="margin:0">${x.miles != null ? x.miles + ' mi' : ''}</small></div>
        <p class="hint" style="margin:2px 0 0">${esc(who.slice(0, 3).join(', '))}${who.length > 3 ? ` +${who.length - 3}` : ''} · ${ps.length} round${ps.length === 1 ? '' : 's'} · last ${esc(rDay(p.played_on))}</p>
        <p class="hint" style="margin:2px 0 6px">${facts.map(esc).join(' · ')}</p>${miniStandings(sm)}</article>`; }).join('')
    : `<p class="hint" style="margin:0">${cloud.user ? 'None of your friends have posted a round within 30 miles yet.' : '<a href="#account">Sign in</a> to see where your friends play.'}</p>`}</section>`;
  // 2) Your most played
  const mp = {}; (S.rounds || []).forEach(e => { const k = courseKey(e.course); if (!k) return; const me = e.players.find(x => x.id === S.meId);
    (mp[k] ||= { name: e.course, id: e.courseId, n: 0, best: null }).n++; if (me?.gross > 0 && (e.holes ?? 18) >= 18 && (mp[k].best == null || me.gross < mp[k].best)) mp[k].best = me.gross; });
  const top = Object.values(mp).sort((a, b) => b.n - a.n).slice(0, 5);
  const mineCard = top.length ? `<section class="card"><h2>Your Most Played</h2><ul class="list">${top.map(c => `<li class="crow"><div><a class="plink" href="#course/${esc(encodeURIComponent(c.id && courseById(c.id) ? c.id : 'name:' + c.name))}"><b>${esc(c.name)}</b></a>
      <div class="sub">${c.n} round${c.n === 1 ? '' : 's'}${c.best ? ` · best ${c.best}` : ''}${near(c.name)?.miles != null ? ` · ${near(c.name).miles} mi` : ''}</div></div></li>`).join('')}</ul></section>` : '';
  // 3) Sponsored (when a course pays for the spot), otherwise a featured local course you haven't played, new each week
  const played = new Set((S.rounds || []).map(e => courseKey(e.course)));
  const pool = list.filter(x => !played.has(courseKey(x.name))), wk = Math.floor(Date.now() / 6048e5), feat = pool.length ? pool[wk % pool.length] : null;
  const sponCard = SPONSORED ? `<section class="card spot"><div class="row"><h2 style="margin:0">${esc(SPONSORED.name)}</h2><span class="chip end">Sponsored</span></div><p class="hint">${esc(SPONSORED.blurb || '')}</p>
      <div class="row"><a class="btn pri" href="#course/${esc(encodeURIComponent(SPONSORED.id))}">See the Course</a>${SPONSORED.link ? `<a class="btn ghost" href="${esc(SPONSORED.link)}" target="_blank" rel="noopener">Book a Tee Time</a>` : ''}</div></section>`
    : feat ? `<section class="card spot"><div class="row"><h2 style="margin:0">Featured Course</h2><span class="chip end">New to you</span></div>
      <a class="spotmain" href="${nearLink(feat)}"><b>${esc(feat.name)}</b><small>${esc([feat.city, feat.type, feat.miles != null ? feat.miles + ' mi away' : ''].filter(Boolean).join(' · '))}</small></a>
      <div class="row"><a class="btn pri" href="${nearLink(feat)}">See the Course</a></div></section>` : '';
  // 4) Every course within 30 miles
  const shown = disc.allNear ? list : list.slice(0, 12);
  const allCard = `<section class="card"><h2>All Courses Near You</h2>${list.length ? `<ul class="list nearlist">${shown.map(x => `<li><a class="plink" href="${nearLink(x)}"><b>${esc(x.name)}</b></a><span class="hint" style="margin:0">${x.miles != null ? x.miles + ' mi' : ''}</span></li>`).join('')}</ul>
      ${list.length > shown.length ? `<button class="ghost" data-act="allNear">Show All ${list.length}</button>` : ''}`
    : `<p class="hint" style="margin:0">${esc(disc.near.err || 'No courses found within 30 miles.')}</p>`}</section>`;
  return where + friendsCard + mineCard + sponCard + allCard;
}
function viewDiscover() {
  const tabs = [['courses', 'Courses'], ['games', 'Games'], ['favorites', 'Favorites']], favG = (S.favGames || []).filter(k => GAMES[k] && !GAMES[k].hidden).length, favC = (S.favCourses || []).map(findCourse).filter(Boolean);
  const head = `<section class="card wizhead"><h1>Discover</h1><p class="hint" style="margin:4px 0 0">Courses near you, where your friends have been playing, and every game you can play.</p>
    <div class="seg discseg" role="tablist" aria-label="Discover">${tabs.map(([k, l]) => `<button role="tab" data-act="discShow" data-v="${k}" class="${disc.show === k ? 'on' : ''}" aria-selected="${disc.show === k}">${l}${k === 'favorites' && favG + favC.length ? ` <small>${favG + favC.length}</small>` : ''}</button>`).join('')}</div>
    ${disc.show === 'games' ? `<div class="seg discseg gkseg" role="group" aria-label="Kind of game">${[['Solo', 'Solo'], ['Singles', 'Singles'], ['Team', 'Team'], ['MultiTeam', 'Multi-Team']].map(([k, l]) => `<button data-act="discKind" data-v="${k}" class="${disc.kind === k ? 'on' : ''}" aria-pressed="${disc.kind === k}">${l}</button>`).join('')}</div>` : ''}</section>`;
  if (disc.show === 'courses') {
    return `${head}${nearbyCards()}<section class="card"><h2>Find a Course</h2><form id="discForm" class="row"><input id="dq" type="search" value="${esc(disc.q)}" placeholder="Search any US course" style="flex:1 1 180px;width:auto" aria-label="Search courses"><button class="pri" type="submit">Search</button></form>
      ${disc.msg ? `<p class="hint">${esc(disc.msg)}</p>` : ''}
      ${disc.results.length ? `<ul class="list">${disc.results.map(r => `<li class="crow"><div><a class="plink" href="#course/oga-${esc(r.id)}"><b>${esc(r.name)}</b></a><div class="sub">${esc([r.city, r.state].filter(Boolean).join(', '))}</div></div><button class="small end" data-act="discSave" data-id="${esc(r.id)}">☆ Save to Favorites</button></li>`).join('')}</ul>` : ''}</section>
      ${S.myCourses?.length ? `<section class="card"><h2>My Courses</h2><ul class="list">${S.myCourses.map(courseRow).join('')}</ul></section>` : ''}
`;
  }
  if (disc.show === 'favorites') return `${head}<section class="card"><h2>Favorite Courses</h2>${favC.length ? `<ul class="list">${favC.map(courseRow).join('')}</ul>` : '<p class="hint" style="margin:0">Tap <b>☆ Favorite</b> on any course and it shows here, and as a one-tap pick when you set up a round.</p>'}</section>` + viewGames(true);
  return head + viewGames(false);
}
function viewGames(onlyFavs) {
  const list = Object.entries(GAMES).filter(([, G]) => !G.hidden), kinds = ['Individual', 'Head to Head', 'Team'];
  const favs = (S.favGames || []).map(k => [k, GAMES[k]]).filter(([, G]) => G && !G.hidden);
  const sub = { Individual: 'Everyone plays their own ball against the whole group.', 'Head to Head': 'One player against one player.', Team: 'Pick teams on the Singles or Teams step, then choose one of these.' };
  const card = ([k, G], top) => `<article class="gcard" ${top ? '' : `id="game-${k}"`}><div class="ghead"><h3>${esc(G.name)}</h3>${favBtn('favGames', k, G.name)}</div>
    <p>${esc(G.blurb)}</p>
    <dl class="gfacts"><div><dt>Players</dt><dd>${esc(gamePlayers(G))}</dd></div><div><dt>Format</dt><dd>${esc(gameTeams(G))}</dd></div><div><dt>Money</dt><dd>${G.solo ? 'None: a personal challenge' : `${esc(G.unit)} (default $${G.stake})`}</dd></div>
      ${G.opts?.length ? `<div><dt>Options</dt><dd>${G.opts.map(o => esc(o.label)).join('; ')}</dd></div>` : ''}</dl></article>`;
  if (onlyFavs) return `<section class="card" id="gk-Favorites"><h2>Favorite Games</h2>${favs.length ? `<p class="hint" style="margin:0 0 6px">These show first when you add games to a round.</p>${favs.map(x => card(x, true)).join('')}` : '<p class="hint" style="margin:0">Tap <b>☆ Favorite</b> on any game and it shows here, and first on the Games step when you set up a round.</p>'}</section>`;
  const sec = { Solo: list.filter(([, G]) => G.solo), Singles: list.filter(([, G]) => !G.solo && !G.team && !G.teams), Team: list.filter(([, G]) => (G.team || G.teams) && G.teams !== 'any'), 'Multi-Team': list.filter(([, G]) => G.teams === 'any') };
  const desc = { Solo: 'Personal challenges with no money. Play them alone, or everyone takes one on at once.', Singles: 'Every player for themselves: the whole group, or one against one.', Team: 'Two teams, usually 2 v 2 inside a foursome.', 'Multi-Team': '2 to 4 teams of any size, or two teams over several rounds. Great for outings and trips.',
    League: 'Season-long standings with your regulars. Pick one of these when you start a league on Play → League.' };
  const only = !onlyFavs && disc.kind ? disc.kind : null;
  return `${Object.keys(sec).filter(t => !only || t.replace(/\W/g, '') === only).map(t => `<section class="card" id="gk-${t.replace(/\W/g, '')}"><h2>${t}</h2><p class="hint" style="margin:0 0 6px">${desc[t]}</p>${sec[t].map(x => card(x)).join('')}
    ${t === 'Multi-Team' ? `<article class="gcard"><div class="ghead"><h3>Ryder Cup</h3></div>
      <p>Two teams play for points over 1 to 8 rounds: four-ball, foursomes, scramble, singles, Stableford or Modified Stableford. Standings carry over between rounds. Pick Ryder Cup on the How Are You Playing step.</p>
      <dl class="gfacts"><div><dt>Players</dt><dd>2–16 players</dd></div><div><dt>Format</dt><dd>Two teams, 1 to 8 rounds</dd></div></dl></article>` : ''}</section>`).join('')}
  ${only ? `<div class="row"><button class="ghost" data-act="discKind" data-v="${only}">Show Every Kind of Game</button></div>` : `  <section class="card" id="gk-League"><h2>League</h2><p class="hint" style="margin:0 0 6px">${desc.League}</p>${Object.values(LEAGUE_FORMATS).map(F => `<article class="gcard"><div class="ghead"><h3>${esc(F.name)}</h3></div><p>${esc(F.blurb)}</p></article>`).join('')}
    <div class="row"><a class="btn ghost" href="#leagues">Go to Leagues</a></div></section>
  <section class="card" id="gk-Favorites"><h2>Your Favorites</h2>${favs.length ? `<p class="hint" style="margin:0 0 6px">These show first when you add games to a round.</p>${favs.map(x => card(x, true)).join('')}` : '<p class="hint" style="margin:0">Tap <b>☆ Favorite</b> on any game and it shows here and first on the Games step.</p>'}</section>
  `}
  <div class="row"><a class="btn pri" href="#round">Set Up a Round</a></div>`;
}
