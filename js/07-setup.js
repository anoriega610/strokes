// Strokes · Play setup, Ryder Cup, scheduled rounds, forecast, game votes
// Part of the app script, loaded in order by index.html (all files share one scope).
/* =========================================================
   7. VIEWS – turn the data into HTML for each tab
   ========================================================= */
function viewSetup() {
  const r = R(), c = makeCtx();
  const siOk = [...r.si].sort((a, b) => a - b).every((v, i) => v === i + 1);
  const holeRow = (label, arr, min, max) => `<tr><th>${label}</th>${HOLES.map(h =>
    `<td><input id="${arr}-${h}" type="number" inputmode="numeric" min="${min}" max="${max}" data-arr="${arr}" data-i="${h}" value="${r[arr][h]}" aria-label="${label} hole ${h+1}"></td>`).join('')}
    <td class="num">${arr === 'pars' ? sum(r.pars) : ''}</td></tr>`;
  const byCity = {}; COURSES.forEach(c => (byCity[c.city] ||= []).push(c));
  const opt = c => `<option value="${esc(c.id)}" ${c.id === r.courseId ? 'selected' : ''}>${esc(c.name)}</option>`;
  const dt = r.tees[r.teeIdx] || r.tees[0];
  const isMine = (S.myCourses || []).some(c => c.id === r.courseId);
  const favCourses = (S.favCourses || []).map(findCourse).filter(Boolean);
  const courseCard = `
  <section class="card">
    <h2>Course</h2>
    ${inShared ? '<p class="hint">Pick from the list below. Searching for new courses is for the host.</p>' : `<div class="row">
      <input id="cq" type="search" placeholder="Search any US course" value="${esc(search.q)}" style="flex:1 1 150px;width:auto" aria-label="Search courses">
      <button class="pri" data-act="searchCourse">Search</button>
    </div>
    ${search.msg ? `<p class="hint">${esc(search.msg)}</p>` : ''}
    ${search.results.length ? `<div class="row" style="margin-top:8px">${search.results.map(c =>
      `<button class="ghost" data-act="pickRemote" data-id="${esc(c.id)}">${esc(c.name)}<span class="hint" style="margin:0">${esc([c.city, c.state].filter(Boolean).join(', '))}</span></button>`).join('')}</div>` : ''}`}

    ${favCourses.length ? `<div class="favpick"><span class="hint" style="margin:0">★ Favorites</span>${favCourses.map(fc => `<button type="button" class="${fc.id === r.courseId ? 'on' : ''}" data-act="pickFavCourse" data-id="${esc(fc.id)}" aria-pressed="${fc.id === r.courseId}">${esc(fc.name)}</button>`).join('')}</div>` : ''}
    <div class="grid4" style="margin-top:14px">
      <label class="f" style="grid-column:span 2">Or pick from your courses (works offline)
        <select id="coursePick" data-course="1">
          ${favCourses.length ? `<optgroup label="★ Favorites">${favCourses.map(opt).join('')}</optgroup>` : ''}
          ${S.myCourses?.length ? `<optgroup label="My courses">${S.myCourses.map(opt).join('')}</optgroup>` : ''}
          ${Object.keys(byCity).sort().map(city => `<optgroup label="${esc(city)}">${byCity[city].map(opt).join('')}</optgroup>`).join('')}
          <option value="" ${r.courseId || r.noCourse ? '' : 'selected'}>Not listed: enter it myself</option>
          ${r.noCourse ? '<option value="__none" selected disabled>Choose a course…</option>' : ''}
        </select></label>
      ${r.courseId || r.noCourse ? '' : `<label class="f" style="grid-column:span 2">Name for this course<input id="f-course" data-f="courseName" value="${esc(r.courseName)}" placeholder="e.g. Rancho Santa Fe CC"></label>`}
    </div>

    ${!r.noCourse && r.courseName ? `<div class="row favrow"><b>${esc(r.courseName)}</b>${r.courseId ? favBtn('favCourses', r.courseId, r.courseName) : `<button type="button" class="favbtn" data-act="favThisCourse"><span aria-hidden="true">☆</span>Favorite</button>`}</div>` : ''}
    ${r.noCourse ? '<p class="hint" style="margin-top:14px">Search for your course, or pick one from the list. Its tees, yardage, rating and slope show up here.</p>' : `<h3 style="margin:16px 0 6px">Tees</h3>
    <table class="teetable"><thead><tr><th>Tee</th><th class="num">Yards</th><th class="num">Rating</th><th class="num">Slope</th><th class="num">Par</th></tr></thead><tbody>
      ${r.tees.map(t => `<tr><td>${teeDot(t)}<b>${esc(t.name)}</b></td><td class="num">${t.yards ? t.yards.toLocaleString() : '–'}</td><td class="num">${rate1(t.rating)}</td><td class="num">${t.slope}</td><td class="num">${sum(r.pars)}</td></tr>`).join('')}
    </tbody></table>
    <p class="hint" style="margin:6px 0 0">Each player picks their tees on the next step.</p>
    <details style="margin-top:12px" ${r.courseId ? '' : 'open'}><summary>Edit tees, ratings and slopes</summary>
      <table class="stack" style="margin-top:8px"><thead><tr><th>Tee</th><th>Course rating</th><th>Slope</th><th>Yards</th><th></th></tr></thead><tbody>
      ${r.tees.map((t, i) => `<tr>
        <td><input id="tn-${i}" data-tee="${i}" data-k="name" value="${esc(t.name)}" aria-label="Tee name"></td>
        <td><input id="tr-${i}" data-tee="${i}" data-k="rating" type="number" step="0.1" value="${t.rating}" aria-label="Course rating"></td>
        <td><input id="ts-${i}" data-tee="${i}" data-k="slope" type="number" min="55" max="155" value="${t.slope}" aria-label="Slope"></td>
        <td><input id="ty-${i}" data-tee="${i}" data-k="yards" type="number" value="${t.yards ?? ''}" aria-label="Yards"></td>
        <td>${r.tees.length > 1 ? `<button class="ghost" data-act="delTee" data-i="${i}" aria-label="Remove tee">Remove</button>` : ''}</td></tr>`).join('')}
      </tbody></table>
      <div class="row" style="margin-top:8px"><button data-act="addTee">+ Add Tee</button></div>
    </details>

    <div class="scroll" style="margin-top:14px"><table class="holes">
      <tr><th>Hole</th>${HOLES.map(h => `<th>${h+1}</th>`).join('')}<th>Tot</th></tr>
      ${dt.holes ? `<tr><th>${esc(dt.name)}</th>${dt.holes.map(y => `<td class="hint" style="margin:0">${y}</td>`).join('')}<td class="num">${sum(dt.holes)}</td></tr>` : ''}
      ${holeRow('Par', 'pars', 3, 6)}${holeRow('SI', 'si', 1, 18)}
    </table></div>
    ${siOk ? '' : '<p class="warn">SI (stroke index) should use each number from 1 to 18 exactly once. 1 is the hardest hole.</p>'}
    ${inShared ? '' : `<div class="row" style="margin-top:12px">
      <button data-act="saveCourse">${isMine ? 'Update in My courses' : 'Save to My courses'}</button>
      ${isMine ? '<button class="ghost" data-act="forgetCourse">Remove from My Courses</button>' : ''}
    </div>`}`}
    <p class="hint">${COURSES.length ? `${COURSES.length} San Diego-area courses built in. ` : ''}Course list from <a href="https://opengolfapi.org" target="_blank" rel="noopener">OpenGolfAPI</a>, course data © OpenStreetMap contributors (ODbL). It's community data, so check it against the scorecard. Not found? Choose "Not listed" and type it in, then save it to My courses.</p>
  </section>`;
  // Who's playing: one list of you, your friends and people you've played with. Tap to pick.
  const playersCard = playersList(r);
  if (fewPlayers() && r.teamMode === 'teams' && R().event !== 'cup') { r.teamMode = 'singles'; fixGames(); }   // 1-2 players: always singles
  const STEPS = steps(), step = STEPS.includes(setupStep) ? setupStep : STEPS[0], idx = STEPS.indexOf(step);
  if (R().event === 'cup' && (step === 'tees' || step === 'pairings') && !isStarted()) syncCupCourse();
  const next = STEPS[idx + 1], prev = STEPS[idx - 1], pick = step === 'size' || step === 'event', block = stepBlock(step, c);
  const head = `<section class="card wizhead"><div class="row" style="align-items:center"><span class="hint" style="margin:0">Step ${idx + 1} of ${STEPS.length}${isStarted() ? ' · editing the round in progress' : ''}</span><a class="btn ghost end small" href="#discover" data-act="discShow" data-v="games">Game Guide</a>${!isStarted() && (R().drafting || R().sched) ? '<button class="ghost small" data-act="playCancel">Close</button>' : ''}</div>
    <h1>${stepTitle(step)}</h1>${stepSub(step) ? `<p class="hint" style="margin:4px 0 0">${stepSub(step)}</p>` : ''}</section>`;
  const body = { when: whenCard, invite: inviteStepCard, size: sizeCard, event: eventCard, players: () => (roundNotice ? `<section class="card"><p class="warn" style="margin:0">${esc(roundNotice)} <button class="linkish" data-act="roundNoticeOk">OK</button></p></section>` : '') + playersCard.replace('<!--invite-->', inviteCard()) + (!isStarted() && !editing && !R().sched ? otherStartsCard() : ''), tees: () => teesCard(c), teams: () => teamsCard(c), games: () => (R().sched ? voteResultCard(R()) : '') + gamesCard(c) + strokesView(c, true),
    cup: () => cupSetupCard(), course: () => courseCard, pairings: () => R().event === 'cup' ? cupPairingsCard() : groupsCard(c) }[step]();
  const nav = `<div class="row stepnav">${prev ? `<button data-act="step" data-s="${prev}">← Back</button>` : ''}
    ${next && !pick ? `<button class="pri end" data-act="step" data-s="${next}" ${block ? 'disabled' : ''}>Next →</button>` : ''}</div>
    ${block && next && !pick ? `<p class="hint" style="text-align:right;margin-top:-6px">${esc(block)}</p>` : ''}`;
  const cupTop = R().event === 'cup' && S.cup && step === 'pairings' ? cupStandingsCard(true) : '';
  const bottom = isStarted() ? startBar(c) : !next && R().sched ? (planSetup() ? planBar(c) : inviteBar()) : !next && R().event !== 'cup' ? startBar(c) : '';
  return `${head}${cupTop}${body}${nav}${bottom}`;
}
// Players step: each player picks their tees, with yardage, course rating and slope on every option
function teesCard(c) {
  const r = R(), ids = c.ids; if (!ids.length) return '';
  const pick = pid => r.ptee[pid] ?? r.teeIdx;
  const opt = (pid, t, i, on) => `<button type="button" class="teeopt ${on ? 'on' : ''}" aria-pressed="${on}" data-act="setTee" data-p="${pid}" data-i="${i}">
      <b>${teeDot(t)}${esc(t.name)}</b><span>${t.yards ? t.yards.toLocaleString() + ' yds' : '–'}</span><span>${rate1(t.rating)} / ${t.slope}</span></button>`;
  const same = ids.every(i => pick(i) === pick(ids[0])) ? pick(ids[0]) : -1;
  return `<section class="card"><h2>Tees</h2>
    <p class="hint" style="margin:0 0 10px">Yards · course rating / slope. Course handicap updates as you pick.</p>
    ${ids.length > 1 ? `<div class="teerow everyone"><div class="teewho"><b>Everyone</b><small>sets all players</small></div>
      <div class="teeopts">${r.tees.map((t, i) => opt('*', t, i, same === i)).join('')}</div></div>` : ''}
    ${ids.map(i => `<div class="teerow"><div class="teewho"><b>${esc(c.name(i))}</b><small>${esc(showIdx(P(i).index))} index · course hcp ${courseHcp(P(i).index, teeOf(i), r.pars)}</small></div>
      <div class="teeopts">${r.tees.map((t, k) => opt(i, t, k, pick(i) === k)).join('')}</div></div>`).join('')}
  </section>`;
}
/* ---------- Play setup: one screen at a time ----------
   Foursome or Multi-group → Single round or Ryder Cup → Players → (Singles/Teams → Games) or (Cup setup) → Course → Pairings */
const planSetup = () => R().sched?.view === 'setup';
// Players first (so the invite can go out), then one group or several, then the kind of event. Fewer than
// 3 players skips Singles or Teams (it's singles). A Ryder Cup in progress edits only its rounds.
const fewPlayers = () => makeCtx().ids.length < 3;
const steps = () => {
  const r = R(), tail = [...(fewPlayers() ? [] : ['teams']), 'games', ...(isMulti() ? ['pairings'] : [])];
  if (r.sched) return planSetup() ? ['players', 'size', 'event', 'course', 'tees', ...tail] : ['when', 'course', 'invite'];
  if (r.event === 'cup') return isStarted() && r.cup ? ['cup'] : ['players', 'size', 'event', 'cup', 'tees', 'pairings'];
  return ['players', 'size', 'event', 'course', 'tees', ...tail];
};
let setupStep = 'players';
const stepTitle = k => ({ when: 'When Is Your Tee Time?', invite: 'Invite Your Group', size: 'One Group or Several?', event: 'One Round or Several?', players: 'Add Players', teams: 'Singles or Teams?',
  tees: 'Pick Everyone\'s Tees', games: 'Pick Your Games', cup: isStarted() && R().cup ? 'Edit the Ryder Cup' : 'Set Up the Ryder Cup', course: 'Where Are You Playing?', pairings: R().event === 'cup' ? 'Pairings for every round' : 'Groups' })[k];
const stepSub = k => ({ when: 'Enter the tee time you booked. Next you pick the course, then send the invite and add it to your calendar. You set up tees and games later.',
  invite: 'Text the invite link. Everyone who taps "I\'m in" is added, and they load straight into the round when you set it up.',
  course: 'Search or pick a course. Every set of tees shows its yardage, course rating and slope.',
  players: 'Add people, pick friends, or text an invite link so they add themselves.',
  size: `${makeCtx().ids.length} player${makeCtx().ids.length === 1 ? '' : 's'}. One group holds 1 to 5; Multi-Group is for 6 or more.`,
  event: 'Play today\'s round, or a Ryder Cup style event over several rounds.',
  tees: 'Yards · course rating / slope. Course handicaps update as you pick.',
  games: 'Pick what you\'re playing for, then check who gets strokes on which holes.',
  teams: R().teamMode === 'teams' ? 'Teams are evened out by handicap index. Tap to move anyone.' : '',
  cup: isStarted() && R().cup ? 'Add or cut rounds, or change the format and course of any round that hasn\'t started. Played rounds stay as they are.' : 'Teams are evened out by handicap index to start. Then pick how many rounds, what each round plays, the course and how points work.',
  pairings: R().event === 'cup' ? 'Shuffled so people play with and against different people each round. Change any match.' : 'Who plays in which group (tee time). Shuffle or move anyone.' })[k] || '';
// Why Next is disabled on a step ('' when it's fine to go on)
function stepBlock(k, c) {
  if (k === 'course') return R().noCourse ? 'Pick a course to continue.' : !R().courseId && !String(R().courseName || '').trim() ? 'Give the course a name.' : '';
  if (k === 'when') return !R().sched?.date || !R().sched?.time ? 'Pick a date and tee time.' : '';
  if (k === 'players') return c.ids.length < 1 ? 'Add at least 1 player.' : c.ids.some(i => !P(i)?.open && !String(P(i)?.name || '').trim()) ? 'Give every player a name.' : '';
  if (k === 'teams' && R().teamMode === 'teams' && c.ids.some(i => !teamOf(i))) return 'Put every player on a team.';
  if (k === 'cup' && S.cup && [1, 2].some(t => !cupPlayers().some(i => cupSideOf(i, t)))) return 'Each team needs at least one player.';
  return '';
}
/* ---------- Scheduled rounds ----------
   A scheduled round is a round set up ahead of time (r.sched = {date, time, at, gap, notes, tz}), saved in S.plans.
   The one you're working on is S.round (r.planId says which plan it is); the others wait in S.plans. */
const plans = () => (S.plans ||= []);
const schedAt = sc => sc?.at ? new Date(sc.at) : sc?.date && sc?.time ? new Date(`${sc.date}T${sc.time}`) : null;
const fmtDay = d => d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
const fmtTime = d => d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
const fmtWhen = d => d ? `${fmtDay(d)} · ${fmtTime(d)}` : 'No tee time yet';
const groupTee = (sc, k) => { const d = schedAt(sc); return d ? new Date(d.getTime() + (k - 1) * (+sc.gap || 10) * 60e3) : null; };
// Start opens 3 hours before the tee time
const canStartPlan = sc => { const d = schedAt(sc); return !!d && Date.now() >= d.getTime() - 3 * 3600e3; };
function stashPlan() {
  const r = R(); if (!r.planId) return;
  const k = plans().findIndex(p => p.id === r.planId), copy = JSON.parse(JSON.stringify(r));
  if (k >= 0) plans()[k].round = copy; else plans().push({ id: r.planId, round: copy });
}
// A clean copy of the current round's setup (players, course, games) with nothing played and no live link
function cleanRound(extra) {
  const r = JSON.parse(JSON.stringify(R()));
  Object.assign(r, { scores: {}, wolf: {}, picks: {}, hole: 0, started: false, liveId: null, shareCode: null, codes: null, joinSeen: [], outs: [],
    cup: null, silent: [], alias: {}, event: 'single', planId: null, sched: null, noCourse: true, drafting: false }, extra || {});
  r.playing.forEach(i => r.scores[i] = HOLES.map(() => null));
  return r;
}
function newPlan() {
  stashPlan();
  S.round = cleanRound({ planId: uid(), sched: { view: 'invite', date: '', time: '', at: null, gap: 10, notes: '', tz: Intl.DateTimeFormat().resolvedOptions().timeZone } });
  S.round.playing = P(S.meId) ? [S.meId] : S.round.playing.slice(0, 1);   // an invite starts with just you; people add themselves
  S.round.team = {}; S.round.group = {}; S.round.games = [];
  S.liveSync = null; plans().push({ id: R().planId, round: JSON.parse(JSON.stringify(R())) });
  editing = false; setupStep = 'when';
}
// Start a Round: a fresh setup that keeps your usual games (a scheduled round stays saved)
function newDraft() {
  stashPlan();
  S.round = cleanRound(); const r = S.round;
  r.playing = P(S.meId) ? [S.meId] : r.playing.slice(0, 1); r.scores = {}; r.playing.forEach(i => r.scores[i] = HOLES.map(() => null));
  r.team = {}; r.group = {}; r.teamsManual = false; r.leagueId = null; r.games = [];   // games start blank
  r.drafting = true; S.liveSync = null; editing = false; setupStep = 'players';
}
// Play Again: same group, course and games as the last round, ready to review and start
function playAgain() {
  const last = S.lastSetup; if (!last) return;
  stashPlan();
  (last.guests || []).forEach(g => { if (!P(g.id)) S.players.push(JSON.parse(JSON.stringify(g))); });   // last time's guests, for this round only
  const r = S.round = JSON.parse(JSON.stringify(last)); delete r.guests;
  r.playing = r.playing.filter(P); if (P(S.meId) && !r.playing.includes(S.meId)) r.playing.unshift(S.meId);
  r.scores = {}; r.playing.forEach(i => r.scores[i] = HOLES.map(() => null));
  r.drafting = true; r.noCourse = !findCourse(r.courseId) && !r.courseName; S.liveSync = null; editing = false;
  setupStep = r.noCourse ? 'course' : 'games';
}
// Is there a setup under way? (otherwise Play shows its start screen)
const isDrafting = () => { const r = R(); return !!(r.drafting || r.sched || (r.event === 'cup' && S.cup && S.cup.status !== 'done')); };
function openPlan(id) {
  if (R().planId === id) return true;
  if (isStarted()) { alert('Finish or discard the round in progress first.'); return false; }
  const p = plans().find(x => x.id === id); if (!p) return false;
  stashPlan(); S.round = JSON.parse(JSON.stringify(p.round)); S.liveSync = null; editing = false; viewGroup = null;
  return true;
}
async function cancelPlan(id) {
  const p = plans().find(x => x.id === id); if (!p) return;
  const lid = R().planId === id ? R().liveId : p.round.liveId;
  S.plans = plans().filter(x => x.id !== id);
  if (R().planId === id) { if (R().liveId) await closeLive('cancelled'); S.round = cleanRound(); R().drafting = false; setupStep = 'players'; }
  else if (lid && cloud.user) cloud.sb.from('live_rounds').update({ status: 'cancelled', updated_at: new Date().toISOString() }).eq('id', lid).then(() => {});
  S.updatedAt = Date.now(); save(); render();
}
// People who joined (or said they're out) a plan you're not looking at right now
async function pullPlans() {
  if (!cloud.user || pullPlans.busy) return; pullPlans.busy = true; let changed = false;
  try {
    for (const p of plans()) {
      const r = p.round; if (!r.liveId || p.id === R().planId) continue;
      const { data } = await cloud.sb.from('live_rounds').select('state, share_code, score_code, edit_code, join_code').eq('id', r.liveId).maybeSingle();
      if (!data) continue;
      r.codes = { view: data.share_code, score: data.score_code, edit: data.edit_code, join: data.join_code };
      const outs = data.state?.outs || []; if (JSON.stringify(outs) !== JSON.stringify(r.outs || [])) { r.outs = outs; changed = true; }
      const votes = data.state?.votes || {}; if (JSON.stringify(votes) !== JSON.stringify(r.votes || {})) { r.votes = votes; changed = true; }
      for (const j of data.state?.joins || []) {
        if ((r.joinSeen ||= []).includes(j.id)) continue;
        r.joinSeen.push(j.id); changed = true;
        let pl = j.friendId && S.players.find(x => x.friendId === j.friendId);
        if (!pl) { pl = { id: j.id, name: j.name, index: j.index ?? 18, venmo: j.venmo || '', ghin: j.ghin || undefined, friendId: j.friendId || undefined, guest: !j.friendId || undefined }; S.players.push(pl); }
        if (!r.playing.includes(pl.id)) { r.playing.push(pl.id); r.scores[pl.id] = HOLES.map(() => null); }
      }
    }
  } finally { pullPlans.busy = false; pullPlans.at = Date.now(); }
  if (changed) { S.updatedAt = Date.now(); saveLocal(); pushUp(); if (route() === 'home') bgRender(); }
}
// Calendar links: an .ics file (Apple, Outlook, most phones) and Google Calendar
function calLinks(code, sc, course, host) {
  const d = schedAt(sc); if (!d || !code) return '';
  const end = new Date(d.getTime() + 4.5 * 3600e3), z = x => x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const g = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Golf at ' + (course || 'the course'))}&dates=${z(d)}/${z(end)}&location=${encodeURIComponent(course || '')}&details=${encodeURIComponent(`Round on Strokes: ${appUrl()}?watch=${code}`)}`;
  return `<div class="row cal"><a class="btn" href="${appUrl()}api/ics?c=${encodeURIComponent(code)}${host ? '&host=1' : ''}">📅 Add to Calendar</a><a class="btn ghost" href="${g}" target="_blank" rel="noopener">Google Calendar</a></div>`;
}
const whenSummary = sc => sc?.date && sc?.time ? `<b>${esc(fmtWhen(schedAt(sc)))}</b><span>Everyone gets reminders 24 hours and 12 hours before.</span>` : '<span>Pick a date and tee time.</span>';
function whenCard() {
  const sc = R().sched || {};
  return `<section class="card when">
    <div class="whenrow">
      <label class="wbox"><span>Date</span><input id="scDate" type="date" data-sched="date" value="${esc(sc.date || '')}"></label>
      <label class="wbox"><span>Tee time</span><input id="scTime" type="time" data-sched="time" value="${esc(sc.time || '')}" step="60"></label>
    </div>
    <label class="wbox"><span>Note for the group <small>optional</small></span><input id="scNotes" data-sched="notes" maxlength="140" value="${esc(sc.notes || '')}" placeholder="Meet at the range at 7:40"></label>
    <div class="whensum" id="whenSum">${whenSummary(sc)}</div></section>`;
}
// Invite step: who's coming, the invite link, and the calendar file
function inviteStepCard() {
  const r = R(), sc = r.sched || {}, code = r.codes?.view || r.codes?.join, d = schedAt(sc);
  if (cloud.user && !r.liveId && d && !inviteStepCard.busy) { inviteStepCard.busy = true; ensureLive().then(() => pullHostRound()).catch(console.error).finally(() => { inviteStepCard.busy = false; commit(); }); }
  const going = r.playing.map(P).filter(Boolean), outs = (r.outs || []);
  return `<section class="card"><h2>${esc(fmtWhen(d))}</h2><p class="hint" style="margin:2px 0 12px">${esc(r.courseName)}${sc.notes ? ` · ${esc(sc.notes)}` : ''}</p>${weatherLine(r)}
    ${cloud.user ? `<div class="grid2"><button class="pri" data-act="shareLink" data-k="join">Text the Invite Link</button>
      ${code ? `<a class="btn" href="${appUrl()}api/ics?c=${encodeURIComponent(code)}&host=1">📅 Apple Calendar</a>` : '<button disabled>📅 Making the Invite…</button>'}</div>
      ${code ? `<p class="hint" style="margin:6px 0 0">The calendar file works with Apple Calendar and Outlook (<a href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Golf at ' + r.courseName)}&dates=${d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}/${new Date(d.getTime() + 4.5 * 3600e3).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}&location=${encodeURIComponent(r.courseName)}" target="_blank" rel="noopener">Google Calendar instead</a>). People who join get their own calendar button.</p>` : ''}`
    : '<p>Sign in to send an invite link and make the calendar invite.</p><a class="btn pri" href="#account">Sign In</a>'}
    <h3 style="margin:18px 0 6px">Going (${going.length})</h3>
    <ul class="list">${going.map(p => `<li class="frow"><span class="mono" aria-hidden="true">${esc((p.name || '?')[0].toUpperCase())}</span><div class="fname">${esc(p.name)}${p.id === S.meId ? '<small>you</small>' : ''}</div><div class="fidx">${esc(showIdx(p.index))}<small>index</small></div></li>`).join('')}</ul>
    ${outs.length ? `<p class="hint">Can't make it: ${outs.map(o => esc(o.name || 'Someone')).join(', ')}</p>` : ''}
    ${going.length < 2 ? '<p class="hint">No one has joined yet. This list updates on its own as people tap the link.</p>' : ''}
    ${voteSetupCard(r)}
  </section>`;
}
// Bottom of the invite: save it to Home
function inviteBar() {
  return `<section class="card startbar plan flat"><div style="flex:1 1 220px"><b>Saved to Home as an upcoming round</b>
    <div class="hint" style="margin:2px 0 0">When you're ready, tap Set up round on Home. Everyone who's in loads into the round, then you pick tees and games.</div></div>
    <div class="row"><button class="pri" data-act="planDone">Done</button></div></section>`;
}
// Bottom of a scheduled round's last step: share, calendar, save
function planBar(c) {
  const r = R(), sc = r.sched, d = schedAt(sc), code = r.codes?.view || r.codes?.join;
  return `<section class="card startbar plan">
    <div style="flex:1 1 220px"><b>${esc(fmtWhen(d))} · ${esc(r.courseName)}</b>
      <div class="hint" style="margin:2px 0 0">${c.ids.length} in${(r.outs || []).length ? ` · ${r.outs.length} can't make it` : ''}. Start round opens on Home 3 hours before tee time.</div>
      ${code ? calLinks(code, sc, r.courseName, true) : ''}</div>
    <div class="row">${cloud.user ? `<button data-act="shareLink" data-k="join">Invite Players</button>${code ? '' : '<button data-act="planCal">📅 Add to Calendar</button>'}` : ''}
      ${canStartPlan(sc) ? '<button class="pri" data-act="startRound">Start Round</button>' : '<button class="pri" data-act="planDone">Save Setup</button>'}</div>
  </section>`;
}
/* ---------- Forecast for a scheduled round (Open-Meteo through /api/weather, cached here for 30 minutes) ---------- */
const wx = {};
function placeOf(r) { const c = findCourse(r.courseId); return { city: r.courseCity || (c && c.city !== 'My courses' ? c.city : ''), lat: r.courseLat || c?.lat || null, lon: r.courseLon || c?.lon || null }; }
function weatherFor(r) {
  const at = schedAt(r?.sched); if (!at || r.noCourse) return null;
  const pl = placeOf(r); if (!pl.city && !pl.lat) return null;
  const key = `${pl.lat || pl.city}|${at.toISOString()}`, hit = wx[key];
  if (!hit || (Date.now() - hit.t > 30 * 60e3 && !hit.busy)) {
    wx[key] = { ...(hit || {}), busy: true, t: hit?.t || 0 };
    const q = new URLSearchParams({ at: at.toISOString(), ...(pl.lat ? { lat: pl.lat, lon: pl.lon } : { city: pl.city }) });
    fetch('api/weather?' + q).then(x => x.json()).then(d => { wx[key] = { d, t: Date.now() }; bgRender(); }).catch(() => { wx[key] = { d: { ok: false, reason: 'down' }, t: Date.now() }; });
  }
  return wx[key]?.d || null;
}
const WX_ICON = c => c == null ? '' : c <= 1 ? '☀️' : c <= 3 ? '⛅' : c <= 48 ? '🌫️' : c >= 95 ? '⛈️' : (c >= 71 && c <= 77) || c >= 85 ? '🌨️' : '🌧️';
function weatherLine(r, compact) {
  const w = weatherFor(r); if (!w) return '';
  if (!w.ok) return w.reason === 'too-far' && !compact ? '<p class="wx muted">Forecast shows up about two weeks before tee time.</p>' : '';
  const windy = w.wind >= 15 || w.gust >= 25, wet = w.rain >= 40;
  return `<p class="wx ${wet ? 'wet' : ''}" title="Forecast for tee time"><span aria-hidden="true">${WX_ICON(w.code)}</span> <b>${w.temp}°</b>${w.label ? ` ${esc(w.label)}` : ''}${compact ? '' : w.hi != null && w.hi !== w.lo ? ` · ${w.lo}°–${w.hi}° during the round` : ''} · ${w.rain ?? 0}% rain · wind ${w.wind} mph${w.gust > w.wind + 5 && !compact ? ` (gusts ${w.gust})` : ''}${windy && !compact ? ' · <b>breezy, club up</b>' : ''}</p>`;
}

/* ---------- Game vote for scheduled rounds ---------- */
const voteTally = r => { const n = {}; Object.values(r.votes || {}).forEach(ks => (ks || []).forEach(k => n[k] = (n[k] || 0) + 1)); return Object.entries(n).filter(([k]) => GAMES[k]).sort((a, b) => b[1] - a[1]); };
function voteSetupCard(r) {
  const opts = (r.sched?.vote || []), favs = S.favGames || [], list = Object.entries(GAMES).filter(([, G]) => !G.hidden).sort(([a], [b]) => (favs.includes(b) - favs.includes(a)));
  const tally = voteTally(r), voters = Object.keys(r.votes || {}).length;
  return `<h3 style="margin:18px 0 6px">Game Vote</h3>
    <p class="hint" style="margin:0 0 8px">Pick the games people can vote on. After someone says they're in, they pick their favorites, and you'll see the tally here and when you set up the round.</p>
    <div class="votepick">${list.map(([k, G]) => `<label class="chk ${opts.includes(k) ? 'on' : ''}"><input type="checkbox" data-voteopt="${k}" ${opts.includes(k) ? 'checked' : ''}> ${esc(G.name)}${favs.includes(k) ? ' <span class="favstar" aria-label="Favorite">★</span>' : ''}</label>`).join('')}</div>
    ${opts.length ? `<p class="hint" style="margin:8px 0 0">${voters ? `<b>${voters} vote${voters === 1 ? '' : 's'} so far:</b> ${tally.map(([k, n]) => `${esc(GAMES[k].name)} ${n}`).join(' · ') || 'no picks yet'}` : 'No votes yet. The invite link asks people to vote after they say they\'re in.'}</p>` : ''}`;
}
function voteResultCard(r) {
  const tally = voteTally(r); if (!(r.sched?.vote || []).length || !tally.length) return '';
  const have = new Set(r.games.map(g => g.type)), top = tally.filter(([k]) => !have.has(k)).slice(0, 3);
  return `<section class="card voteres"><div class="row"><h3 style="margin:0">The Group Voted</h3>${top.length ? `<button class="pri end small" data-act="useVote">Add ${top.map(([k]) => esc(GAMES[k].name)).join(', ')}</button>` : '<span class="chip good end">Top picks added ✓</span>'}</div>
    <p class="hint" style="margin:6px 0 0">${tally.map(([k, n]) => `${esc(GAMES[k].name)} <b>${n}</b>`).join(' · ')}</p></section>`;
}
// Home: your scheduled rounds
function upcomingCard() {
  const list = plans().map(p => p.id === R().planId ? { id: p.id, round: R() } : p).filter(p => p.round?.sched)
    .sort((a, b) => (schedAt(a.round.sched)?.getTime() || 0) - (schedAt(b.round.sched)?.getTime() || 0));
  if (!list.length) return '';
  if (cloud.user && (!pullPlans.at || Date.now() - pullPlans.at > 20000)) setTimeout(pullPlans, 0);
  const nudge = cloud.user && pushState() === 'off' ? `<p class="hint" style="margin:0 0 10px">Want a heads-up 24 and 12 hours before tee time? <button class="linkish" data-act="pushOn">Turn On Phone Alerts</button></p>`
    : cloud.user && pushState() === 'ios' ? '<p class="hint" style="margin:0 0 10px">Add Strokes to your home screen to get a phone alert before tee time.</p>' : '';
  return `<section class="card wide upcoming"><h2>Upcoming Rounds</h2>${nudge}
    ${list.map(({ id, round: r }) => { const d = schedAt(r.sched), names = r.playing.map(P).filter(Boolean).map(p => short(p.name)), outs = (r.outs || []).length;
      return `<div class="plan-row">
        <div class="pwhen">${d ? `<span>${d.toLocaleDateString(undefined, { weekday: 'short' })}</span><b>${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</b><span>${fmtTime(d)}</span>` : '<b>–</b>'}</div>
        <div class="pinfo"><b>${esc(r.courseName)}</b><div class="hint" style="margin:2px 0 0">${names.length} in: ${names.slice(0, 4).join(', ')}${names.length > 4 ? ` +${names.length - 4}` : ''}${outs ? ` · ${outs} out` : ''}${r.format === 'multi' ? ` · ${r.groupN || 2} groups` : ''}</div>
          ${r.sched.notes ? `<div class="hint" style="margin:2px 0 0">${esc(r.sched.notes)}</div>` : ''}${weatherLine(r, true)}
          ${voteTally(r).length ? `<div class="hint" style="margin:2px 0 0">Game vote: ${voteTally(r).slice(0, 3).map(([k, n]) => `${esc(GAMES[k].name)} ${n}`).join(' · ')}</div>` : ''}
          <div class="row" style="margin-top:8px">${r.sched.ready ? `${canStartPlan(r.sched) ? `<button class="pri" data-act="planStart" data-id="${id}">Start Round</button>` : ''}<button data-act="planSetup" data-id="${id}">Edit Setup</button>`
              : `<button class="pri" data-act="planSetup" data-id="${id}">Set Up Round</button>`}
            <button data-act="planOpen" data-id="${id}">Edit Invite</button>
            ${cloud.user ? `<button data-act="planShare" data-id="${id}">Invite</button>` : ''}
            ${r.codes?.view || r.codes?.join ? `<a class="btn ghost" href="${appUrl()}api/ics?c=${encodeURIComponent(r.codes.view || r.codes.join)}&host=1">📅 Calendar</a>` : ''}
            <button class="linkish" data-act="planCancel" data-id="${id}">Cancel Round</button></div></div>
      </div>`; }).join('')}
  </section>`;
}
function inviteCard() {
  const r = R(), joined = (r.joinSeen || []).map(P).filter(Boolean);
  return `<section class="card"><h3>Invite with a Link</h3>
    <p class="hint" style="margin:2px 0 10px">Opens in any browser, no app needed.</p>
    ${cloud.user ? `<div class="links">
      <div><b>Invite players</b><span class="hint">They add their name and handicap and show up in your list</span><button data-act="shareLink" data-k="join">Share</button></div>
      <div><b>Follow along</b><span class="hint">Watch the scorecard and game scores live</span><button data-act="shareLink" data-k="view">Share</button></div>
    </div>${joined.length ? `<p class="hint" style="margin:8px 0 0">Joined from your link: ${joined.map(p => esc(p.name)).join(', ')}</p>` : ''}
    ${r.liveId ? '<p class="hint" style="margin:6px 0 0">Link went to the wrong people? <button class="linkish" data-act="resetLinks">Reset Links</button></p>' : ''}
    ${roundLinkErr ? `<p class="warn">${esc(roundLinkErr)}</p>` : ''}` : '<a class="btn pri" href="#account">Sign In to Send Links</a>'}
  </section>`;
}
let pEdit = null;   // the player whose details are open for editing
// How many players this round can hold: one group (up to 5) or a multi-group outing / Ryder Cup (up to 16)
const playerCap = (r = R()) => !isStarted() || r.event === 'cup' || r.format === 'multi' ? 16 : 5;   // pick everyone first; one group is capped once it's playing
const pUI = { people: false, groups: false, g: null, q: '' };
// How often you've played with someone: rounds in your history with them in it
function playedWith(p) {
  return (S.rounds || []).filter(e => e.players.some(x => (p.id && x.id === p.id) || (p.friendId && x.friendId === p.friendId) || (p.fid && x.friendId === p.fid))).length;
}
function playersList(r) {
  const me = P(S.meId), pf = prof(), mid = isStarted(), cap = playerCap(r), n = r.playing.length, full = n >= cap, multi = cap > 5;
  const fr = id => social.friends.find(f => f.id === id);
  const savedFriendIds = new Set(S.players.filter(p => p.friendId).map(p => p.friendId));
  const others = S.players.filter(p => p.id !== S.meId);
  const picked = others.filter(p => r.playing.includes(p.id));
  const newFriends = cloud.user && !inShared ? social.friends.filter(f => !savedFriendIds.has(f.id)) : [];
  const sub = (p, on) => [p.friendId ? (fr(p.friendId) ? 'Friend' : 'Linked account') : p.joined ? '<span class="chip good">Joined with your link</span>' : on ? '<span class="chip">Stand-in</span>' : 'Guest', `Index ${esc(showIdx(p.index))}`, p.venmo ? 'Venmo @' + esc(p.venmo) : ''].filter(Boolean).join(' · ');
  const missed = p => mid && r.playing.includes(p.id) ? HOLES.filter(h => h < r.hole && (r.scores[p.id] || [])[h] == null).length : 0;
  const lock = on => !on && full ? 'disabled' : '';
  const openRow = p => `<li class="prow2 pspot on"><label class="ppick" for="pn-${p.id}"><span class="mono" aria-hidden="true">+</span>
      <span class="pinfo"><input id="pn-${p.id}" data-p="${p.id}" data-k="name" class="spotname" placeholder="Open spot · type a name" aria-label="Name for this open spot" autocomplete="off">
      <small>Whoever joins with your invite link takes this spot</small></span></label>
      <button class="linkish" data-act="delPlayer" data-id="${p.id}" aria-label="Remove this open spot">Remove</button></li>`;
  const row = p => { if (p.open && !p.name) return openRow(p); const on = r.playing.includes(p.id), open = pEdit === p.id;
    return `<li class="prow2 ${on ? 'on' : ''}" data-pname="${esc(String(p.name || '').toLowerCase())}">
      <label class="ppick"><input type="checkbox" id="pl-${p.id}" data-play="${p.id}" ${on ? 'checked' : ''} ${lock(on)}><span class="mono" aria-hidden="true">${esc((p.name || '?')[0].toUpperCase())}</span>
        <span class="pinfo"><b>${esc(p.name || 'New guest')}</b><small>${sub(p, on)}${missed(p) ? ` · <b class="warn-t">${missed(p)} hole${missed(p) === 1 ? '' : 's'} to fill in</b>` : ''}</small></span></label>
      ${on ? `<button class="linkish" data-act="pEdit" data-id="${p.id}" aria-expanded="${open}">${open ? 'Done' : 'Edit'}</button>` : ''}
      ${on && p.friendId ? `<label class="chk editchk"><input type="checkbox" data-editor="${p.id}" ${(r.editors || []).includes(p.id) ? 'checked' : ''}> Allowed to edit scores</label>`
        : on && !p.joined ? '<span class="editchk muted">Can edit scores once they take this spot with your invite link</span>' : ''}
      ${on && open ? `<div class="pedit grid2">
        <label class="f">Name<input id="pn-${p.id}" data-p="${p.id}" data-k="name" value="${esc(p.name)}" placeholder="First and last name"></label>
        <label class="f">Handicap index<input id="pi-${p.id}" data-p="${p.id}" data-k="index" inputmode="decimal" value="${showIdx(p.index)}"></label>
        <label class="f">Venmo username<input id="pv-${p.id}" data-p="${p.id}" data-k="venmo" placeholder="@username" value="${esc(p.venmo)}"></label>
        <div class="row" style="align-items:flex-end">${p.ghin ? `<button class="ghost" data-act="checkGhin" data-g="${esc(p.ghin)}">Check GHIN ${esc(p.ghin)}</button>` : ''}<button class="ghost danger" data-act="delPlayer" data-id="${p.id}">Remove ${esc(short(p.name || 'guest'))}</button></div></div>` : ''}
    </li>`; };
  const friendRow = f => `<li class="prow2" data-pname="${esc(String(f.display_name || f.username || '').toLowerCase())}"><label class="ppick"><input type="checkbox" data-friendplay="${esc(f.id)}" ${lock(false)}><span class="mono" aria-hidden="true">${esc((f.display_name || '?')[0].toUpperCase())}</span>
      <span class="pinfo"><b>${esc(f.display_name || f.username || 'Friend')}</b><small>Friend${f.handicap_index != null ? ` · Index ${esc(showIdx(+f.handicap_index))}` : ''}</small></span></label></li>`;
  // Your People: everyone you can add, most-played first
  const people = [...others.filter(p => !r.playing.includes(p.id) && !isGuest(p)).map(p => ({ k: playedWith(p), name: p.name, html: () => row(p) })),
    ...newFriends.map(f => ({ k: playedWith({ fid: f.id }), name: f.display_name || '', html: () => friendRow(f) }))]
    .sort((a, b) => b.k - a.k || String(a.name).localeCompare(String(b.name)));
  const groups = !inShared ? (social.groups || []).filter(g => g.mine === 'joined') : [];
  const memberRow = m => { const p = S.players.find(x => x.friendId === m.id); if (p) return row(p); const f = fr(m.id); return f ? friendRow(f) : `<li class="prow2 muted"><span class="pinfo"><b>${esc(m.display_name || 'Golfer')}</b><small>Not your friend yet</small></span></li>`; };
  const drop = (key, title, count, body) => `<div class="pdrop ${pUI[key] ? 'open' : ''}"><button type="button" class="ghead" data-act="pDrop" data-k="${key}" aria-expanded="${!!pUI[key]}"><span class="gname"><b>${title}</b><small>${count}</small></span><span class="gchev" aria-hidden="true"></span></button>${pUI[key] ? body : ''}</div>`;
  const slots = mid && !multi ? Math.max(0, cap - n) : 0;
  return `<section class="card">
    <div class="row"><h2 style="margin:0">${n === 1 ? 'Just You' : 'Your Group'}</h2><span class="chip end ${full ? 'good' : ''}">${mid ? `${n} of ${cap}${full ? ' · Full' : ''}` : `${n} player${n === 1 ? '' : 's'}${full ? ' · Full' : ''}`}</span></div>
    ${mid ? '<p class="hint" style="margin:4px 0 0">Adding someone mid-round? Tick them, then fill in the holes they missed on the scorecard.</p>' : ''}
    <ul class="plist">
      ${me ? `<li class="prow2 on me"><label class="ppick"><input type="checkbox" data-play="${me.id}" ${r.playing.includes(me.id) ? 'checked' : ''} ${lock(r.playing.includes(me.id))}><span class="mono" aria-hidden="true">${esc((pf.name || me.name || '?')[0].toUpperCase())}</span>
        <span class="pinfo"><b>${esc(pf.name || me.name)} <span class="chip good">You</span></b><small>Index ${esc(showIdx(pf.index ?? me.index))}${pf.venmo ? ' · Venmo @' + esc(pf.venmo) : ''}</small></span></label><a class="linkish" href="#account">Edit</a></li>` : ''}
      ${picked.map(row).join('')}
      ${slots ? `<li class="pslot">Room for ${slots} more</li>` : ''}
    </ul>
    <div class="row" style="margin-top:12px"><button data-act="addPlayer" ${full ? 'disabled title="Every spot is filled"' : ''}>+ Add Guest</button>${full ? `<span class="hint" style="margin:0">All ${cap} spots are filled. Untick someone to swap them out.</span>` : ''}</div>
    <p class="hint">Add Guest makes an open spot. Type a name, or leave it open: when someone opens your invite link they fill the next open spot, and you'll see them appear here. Open spots nobody fills are left out when you start.</p>
    ${ghinNote && route() === 'round' ? `<p class="hint">${ghinNote}</p>` : ''}
  </section>
  <!--invite-->
  <section class="card pcard">
    ${drop('people', 'Your People', people.length ? `${people.length} to choose from · most played first` : 'No one yet', `
      <input id="peopleQ" type="search" class="psearch" placeholder="Search your people" value="${esc(pUI.q)}" aria-label="Search your people" autocomplete="off">
      ${people.length ? `<ul class="plist" id="peopleList">${people.map(x => x.html()).join('')}</ul><p class="hint" id="peopleNone" hidden>No one matches.</p>`
        : `<p class="hint">People you add or play with show up here.${cloud.user && !social.friends.length ? ' <a href="#social">Find friends</a> to add them in one tap.' : ''}</p>`}`)}
    ${groups.length ? drop('groups', 'Your Groups', `${groups.length} group${groups.length === 1 ? '' : 's'}`, `<ul class="plist">${groups.map(g => { const ms = g.members.filter(m => m.status === 'joined' && m.id !== cloud.user?.id), open = pUI.g === g.id;
        return `<li class="pgroup ${open ? 'open' : ''}"><div class="row"><button type="button" class="ghead" data-act="pGroup" data-g="${g.id}" aria-expanded="${open}"><span class="gname"><b>${esc(g.name)}</b><small>${ms.length + 1} member${ms.length ? 's' : ''}</small></span><span class="gchev" aria-hidden="true"></span></button>
          <button class="small" data-act="grAddPlay" data-g="${g.id}" ${full ? 'disabled' : ''}>Add Group</button></div>
          ${open ? `<ul class="plist">${ms.map(memberRow).join('')}</ul>` : ''}</li>`; }).join('')}</ul>`) : ''}
  </section>`;
}
// Step 2: one group (1 to 5, playing alone included) or several groups (6 to 16)
function sizeCard() {
  const r = R(), n = makeCtx().ids.length, m = isMulti(), fourOk = n <= 5, multiOk = n >= 6;
  const opt = (v, on, ok, title, text) => `<button data-act="pickSize" data-v="${v}" class="${on && ok ? 'on' : ''}" ${ok ? '' : 'disabled aria-disabled="true"'}><b>${title}</b><span>${text}</span></button>`;
  return `<section class="card"><div class="fmt">
    ${opt('four', !m, fourOk, '1-5 People', fourOk ? (n === 1 ? 'Just you: solo games are ready.' : 'One group, any games you like.') : `One group holds up to 5. You have ${n}, so pick Multi-Group.`)}
    ${opt('multi', m, multiOk, 'Multi-Group', multiOk ? 'An outing or trip: 6 to 16 players in 2 to 4 groups, one leaderboard.' : `For 6 or more players. You have ${n}. Go back to add more.`)}
  </div></section>`;
}
// Step 3: today's round, or a multi-round event (Ryder Cup style: two teams, points, several rounds)
function eventCard() {
  const r = R(), n = makeCtx().ids.length, cup = r.event === 'cup', L = r.leagueId ? (social.leagues || []).find(x => x.id === r.leagueId) : null;
  const cupOk = n >= 2 && !r.sched && !r.leagueId;
  return `<section class="card"><div class="fmt">
    <button data-act="pickEvent" data-e="single" class="${!cup ? 'on' : ''}"><b>One Round</b><span>${L ? `Counts for ${esc(L.name)}: ${esc(leagueRuleText(L))}. Add any games too.` : 'Today\'s round with whatever games you pick.'}</span></button>
    <button data-act="pickEvent" data-e="cup" class="${cup ? 'on' : ''}" ${cupOk ? '' : 'disabled aria-disabled="true"'}><b>Multi-Round</b><span>${cupOk ? 'Two teams play for points over 1 to 8 rounds (Ryder Cup style). Standings carry over.' : r.leagueId ? 'League rounds are one round at a time.' : r.sched ? 'Set up multi-round events when you start, not on a scheduled round.' : 'Needs at least 2 players for two teams.'}</span></button>
  </div>${L ? '<p class="hint">Not meant for the league? <button class="linkish" data-act="noLeague">Make it a regular round</button></p>' : ''}
  ${S.cup && S.cup.status !== 'done' && !cup && !r.sched ? `<p class="hint">You have a Ryder Cup in progress (${esc(S.cup.name)}). Pick Multi-Round to continue it.</p>` : ''}</section>`;
}
// Bottom of Add Players: run it back, schedule for later, or open a round you scheduled
function otherStartsCard() {
  const last = S.lastSetup, lastPlayers = last ? last.playing.filter(P).map(i => short(P(i).name)) : [];
  return `<section class="card"><h2>Other Ways to Start</h2>
    <div class="row">${R().playing.length > 1 || !R().noCourse ? '<button class="ghost" data-act="startOver">Start Over</button>' : ''}${last ? `<button data-act="playAgain">Play Again${lastPlayers.length > 1 ? ` with ${esc(lastPlayers.filter((_, k) => k).slice(0, 3).join(', '))}` : ''}</button>` : ''}<button class="ghost" data-act="newPlan">Schedule a Round for Later</button></div>
    ${last ? `<p class="hint" style="margin:8px 0 0">Play Again copies last time's group, course (${esc(last.courseName || 'none')}) and games.</p>` : ''}
  </section>${upcomingCard()}`;
}
function teamsCard(c) {
  const r = R(), tm = r.teamMode === 'teams', N = r.teamN || 2, m = isMulti(), ids = c.ids;
  const T = teamsOf(ids), warn = [];
  if (tm) { T.filter(t => t.length > MAX_TEAM).forEach(t => warn.push(`${teamName(t)} has ${t.length} players. Teams can have up to ${MAX_TEAM}.`));
    if (ids.some(i => !teamOf(i))) warn.push('Some players aren\'t on a team yet.'); }
  if (!m && ids.length > 5) warn.push(`${ids.length} players is more than one group. Go back to step 1 and pick Multi-group to split them up.`);
  const idx = i => +(P(i)?.index ?? 0) || 0;
  return `<section class="card">
    <div class="fmt fmt2">
      <button data-act="teamMode" data-v="singles" class="${tm ? '' : 'on'}" aria-pressed="${!tm}"><b>Singles</b><span>Everyone plays for themselves${m ? ', one leaderboard across every group' : ''}.</span></button>
      <button data-act="teamMode" data-v="teams" class="${tm ? 'on' : ''}" aria-pressed="${tm}"><b>Teams</b><span>2 to 4 teams of up to ${MAX_TEAM}, evened out by handicap.</span></button>
    </div>
    ${tm ? `<div class="row" style="margin-top:12px"><label class="f" style="flex:1 1 200px">Number of teams<div class="seg seg3">${[2, 3, 4].map(v => `<button type="button" data-act="teamN" data-v="${v}" class="${N === v ? 'on' : ''}" aria-pressed="${N === v}">${v}</button>`).join('')}</div></label>
      <button class="ghost end" data-act="autoTeams">Even Out Again</button></div>
      <div class="teams" style="margin-top:14px">${ids.map(i => `<div class="trow2">
        <div><b>${esc(c.name(i))}</b><small class="hint" style="margin:0;display:block">Index ${esc(showIdx(P(i).index))}</small></div>
        <div class="seg seg${N}" aria-label="Team for ${esc(c.name(i))}">${Array.from({ length: N }, (_, k) => `<button type="button" class="t${k + 1} ${teamOf(i) === k + 1 ? 'on' : ''}" data-act="setTeamP" data-p="${i}" data-v="${k + 1}" aria-pressed="${teamOf(i) === k + 1}">T${k + 1}</button>`).join('')}</div>
      </div>`).join('')}</div>
      <div class="tsum">${T.map(t => `<div><span class="tdot t${teamNo(t)}"></span><b>${teamName(t)}</b> (${t.length}): ${t.map(i => esc(short(c.name(i)))).join(', ')} <span class="hint" style="margin:0">· combined index ${Math.round(sum(t.map(idx)) * 10) / 10}</span></div>`).join('')}</div>` : ''}
    ${warn.map(w => `<p class="warn">${esc(w)}</p>`).join('')}
  </section>`;
}
// Groups (tee times) for a multi-group single round
function groupsCard(c) {
  const r = R(), Gn = r.groupN || 2, ids = c.ids, groups = Array.from({ length: Gn }, (_, k) => ids.filter(i => groupOf(i) === k + 1)), warn = [];
  groups.forEach((g, k) => { if (g.length > 5) warn.push(`Group ${k + 1} has ${g.length} players. Most courses allow 4 (sometimes 5).`); if (!g.length) warn.push(`Group ${k + 1} is empty.`); });
  return `<section class="card">
    <div class="row"><label class="f" style="flex:1 1 200px">Number of groups<div class="seg seg3">${[2, 3, 4].map(v => `<button type="button" data-act="groupN" data-v="${v}" class="${Gn === v ? 'on' : ''}" aria-pressed="${Gn === v}">${v}</button>`).join('')}</div></label>
      ${r.sched ? `<label class="f" style="width:150px">Minutes apart<input type="number" min="5" max="20" step="1" inputmode="numeric" data-sched="gap" value="${esc(r.sched.gap ?? 10)}"></label>` : ''}
      <button class="pri end" data-act="shuffleGroups">🔀 Shuffle Groups</button></div>
    <div class="groups">${groups.map((g, k) => `<div class="gbox"><h3>Group ${k + 1}${r.sched && groupTee(r.sched, k + 1) ? ` · ${esc(fmtTime(groupTee(r.sched, k + 1)))}` : ''} <span class="hint" style="margin:0">(${g.length})</span></h3>
      ${g.map(i => `<div class="trow2"><div>${teamOf(i) ? `<span class="tdot t${teamOf(i)}"></span>` : ''}<b>${esc(c.name(i))}</b></div>
        <div class="seg seg${Gn}" aria-label="Group for ${esc(c.name(i))}">${Array.from({ length: Gn }, (_, x) => `<button type="button" class="${groupOf(i) === x + 1 ? 'on' : ''}" data-act="setGroup" data-p="${i}" data-v="${x + 1}" aria-pressed="${groupOf(i) === x + 1}">G${x + 1}</button>`).join('')}</div></div>`).join('') || '<p class="hint">Empty</p>'}</div>`).join('')}</div>
    ${warn.map(w => `<p class="warn">${esc(w)}</p>`).join('')}
    ${r.teamMode === 'teams' ? '<p class="hint">Shuffling spreads each team across the groups.</p>' : ''}
  </section>`;
}
// Can this game be played with the current setup? '' if yes, otherwise why not
function whyNot(type) {
  const G = GAMES[type], c = makeCtx(), r = R(), all = c.ids, tm = r.teamMode === 'teams';
  const sets = isMulti() ? Array.from({ length: r.groupN || 2 }, (_, k) => all.filter(i => groupOf(i) === k + 1)) : [all];
  if (G.team && !tm) return type === 'bestball' && sets.some(x => x.length === 4) ? '' : 'Needs teams';
  if (G.teams === 'pairs') return sets.some(x => { const T = teamsOf(x); return T.length === 2 && T.every(t => t.length === 2); }) ? '' : `Needs ${isMulti() ? 'a group with ' : ''}two teams of 2`;
  if (G.teams === 'two') { const T = teamsOf(all); return T.length === 2 && T[0].length === T[1].length ? '' : 'Needs exactly 2 teams of the same size'; }
  if (G.teams === 'any') return teamsOf(all).length >= 2 && all.every(teamOf) ? '' : 'Needs every player on a team';
  if (G.min === G.max) return sets.some(x => x.length >= G.min) && (G.min !== 3 && G.min !== 4 || sets.some(x => x.length === G.min)) ? '' : `Needs ${isMulti() ? 'a group of ' : ''}${G.min} players`;
  return all.length >= G.min ? '' : `Needs at least ${G.min} players`;
}
// Who plays a newly added game: everyone, or (for group games in a multi-group round) the first group it fits
function defaultWho(type) {
  const G = GAMES[type], c = makeCtx(), all = c.ids, r = R();
  const sets = isMulti() ? Array.from({ length: r.groupN || 2 }, (_, k) => all.filter(i => groupOf(i) === k + 1)) : [all];
  if (type === 'match') {
    for (const x of sets) { const T = teamsOf(x); if (T.length >= 2) return [T[0][0], T[1][0]]; }
    const x = sets.find(x => x.length >= 2) || all; return x.slice(0, 2);
  }
  if (!G.group || !isMulti()) return [];
  const ok = sets.find(x => !gameNeed({ type, opts: {} }, { ...c, ids: x })) || sets[0];
  return ok.length === all.length ? [] : [...ok];
}
function gamesCard(c) {
  const list = Object.entries(GAMES).filter(([, G]) => !G.hidden).map(([k, G]) => ({ k, G, why: whyNot(k) }));
  // Favorites first, then games from your recent rounds, then everything else
  const favs = S.favGames || [], byName = Object.fromEntries(Object.entries(GAMES).map(([k, G]) => [G.name.toLowerCase(), k]));
  const recent = [...new Set((S.rounds || []).slice(0, 15).flatMap(e => (e.games || []).map(n => byName[String(n).toLowerCase()]).filter(Boolean)))].filter(k => !favs.includes(k));
  const okAll = list.filter(x => !x.why), no = list.filter(x => x.why);
  const groups = [['Favorites', okAll.filter(x => favs.includes(x.k)).sort((a, b) => favs.indexOf(a.k) - favs.indexOf(b.k))],
    ['Recent', okAll.filter(x => recent.includes(x.k)).sort((a, b) => recent.indexOf(a.k) - recent.indexOf(b.k))],
    [favs.length || recent.length ? 'More Games' : 'All Games', okAll.filter(x => !favs.includes(x.k) && !recent.includes(x.k))]].filter(([, xs]) => xs.length);
  const first = t => t.split(/(?<=\.) /)[0];
  return `<section class="card">
    <h2>Games &amp; Stakes</h2>
    ${R().games.length ? R().games.map(g => gameSetup(g, c)).join('') : '<p class="hint">No games picked yet. Tap one below to add it: favorites first, then what you\'ve played lately.</p>'}
  </section>
  <section class="card">
    <div class="row" style="align-items:baseline"><h3>Add a Game</h3><a class="linkish end" href="#discover" data-act="discShow" data-v="games">Game Guide${(S.favGames || []).length ? '' : ': star your favorites'}</a></div>
    ${groups.map(([title, xs]) => `<h4 class="gpickh">${title === 'Favorites' ? '★ ' : ''}${title}</h4><div class="gpick">${xs.map(x => { const have = R().games.some(g => g.type === x.k); return `<button data-act="addGame" data-t="${x.k}" ${have ? 'disabled aria-disabled="true"' : ''}><b>${have ? '✓ ' : isFav('favGames', x.k) ? '<span class="favstar" aria-label="Favorite">★</span> ' : ''}${x.G.name}${x.G.team ? ' <span class="chip">Team</span>' : ''}</b><span>${have ? 'Added above' : esc(first(x.G.blurb))}</span></button>`; }).join('')}</div>`).join('')}
    ${no.length ? `<details style="margin-top:10px"><summary>Other games (need a different setup)</summary><ul class="live">${no.map(x => `<li><b>${x.G.name}:</b> ${esc(x.why)}</li>`).join('')}</ul></details>` : ''}
  </section>`;
}
function friendPicker() {
  if (inShared || !cloud.user || !social.ready) return '';
  const r = R(), avail = social.friends.filter(f => { const p = S.players.find(x => x.friendId === f.id); return !p || !r.playing.includes(p.id); });
  if (!social.friends.length) return '<a class="btn ghost" href="#social">+ Find Friends</a>';
  if (!avail.length) return '';
  return `<select id="friendPick" style="width:auto" aria-label="Friend to add">${avail.map(f => `<option value="${esc(f.id)}">${esc(f.display_name || f.username)}${f.handicap_index != null ? ' (' + esc(showIdx(+f.handicap_index)) + ')' : ''}</option>`).join('')}</select>
    <button class="pri" data-act="addFriend">+ Add Friend to Game</button>`
    + ((social.groups || []).some(g => g.mine === 'joined') ? `<div class="row grouppick"><span class="hint" style="margin:0">Add a group:</span>${social.groups.filter(g => g.mine === 'joined').map(g => `<button data-act="grAddPlay" data-g="${g.id}">+ ${esc(g.name)} <small>${g.members.filter(m => m.status === 'joined').length}</small></button>`).join('')}</div>` : '');
}
// Pinned bar at the bottom of setup: Start round (or Back to scoring when editing mid-round)
function startBar(c) {
  const r = R(), dt = r.tees[r.teeIdx] || r.tees[0], live = isStarted();
  const okGames = r.games.filter(g => fits(g, c)).length;
  return `<section class="card startbar">
    <div style="flex:1 1 200px"><b>${esc(r.courseName)} · ${esc(dt.name)}</b>
      <div class="hint" style="margin:2px 0 0">${c.ids.length} player${c.ids.length === 1 ? '' : 's'} · ${okGames} game${okGames === 1 ? '' : 's'} ready${okGames < r.games.length ? ` · ${r.games.length - okGames} need a different number of players` : ''}</div></div>
    ${live ? '<button class="pri" data-act="backToScoring">Back to Scoring →</button>'
      : `<button class="pri" data-act="startRound" ${c.ids.length ? '' : 'disabled'}>Start Round →</button>`}
  </section>`;
}
function gameSetup(g, c) {
  const G = GAMES[g.type], n = c.ids.length;
  const opt = o => o.type === 'teams'
    ? (R().teamMode !== 'teams' && c.ids.length === 4 ? (() => { const [A] = teamsFor(c, g); return `<div class="teams" style="grid-column:1/-1">${c.ids.map(i => { const t = A.includes(i) ? 1 : 2; return `<div class="trow">
        <b>${esc(c.name(i))}</b>
        <div class="seg seg2" role="group" aria-label="Team for ${esc(c.name(i))}">${[1, 2].map(n => `<button type="button" class="${t === n ? 'on' : ''}" aria-pressed="${t === n}" data-act="setTeam" data-g="${g.id}" data-p="${i}" data-t="${n}">Team ${n}</button>`).join('')}</div></div>`; }).join('')}</div>`; })() : '')
    : `<label class="chk"><input type="checkbox" id="o-${g.id}-${o.k}" data-g="${g.id}" data-k="opt:${o.k}" ${g.opts[o.k] ? 'checked' : ''}> ${o.label}</label>`;
  return `<div class="game">
    <div class="row"><h3>${G.name}</h3><button class="ghost end" data-act="delGame" data-id="${g.id}" aria-label="Remove ${G.name}">Remove</button></div>
    <p class="hint" style="margin:4px 0 10px">${G.blurb}</p>
    <div class="grid4">
      <label class="f">${G.unit}<input id="st-${g.id}" type="number" min="0" step="0.5" inputmode="decimal" data-g="${g.id}" data-k="stake" value="${g.stake}"></label>
      ${G.opts.map(opt).join('')}
    </div>
    ${whoPicker(g, c)}
    ${(() => { const need = gameNeed(g, gameCtx(c, g)); return need ? `<p class="warn">${esc(need)}</p>` : ''; })()}
  </div>`;
}
// Which players are in a game (shown in multi-group rounds, for match play, or when not everyone fits)
function whoPicker(g, c) {
  const G = GAMES[g.type], gc = gameCtx(c, g), r = R();
  const show = isMulti() || g.type === 'match' || c.ids.length > G.max || (g.who || []).length;
  if (!show) return '';
  const groups = isMulti() ? Array.from({ length: r.groupN || 2 }, (_, k) => k + 1) : [];
  return `<div class="who"><span class="hint" style="margin:0">Who's in (${gc.ids.length}):</span>
    <div class="row" style="margin-top:6px">${c.ids.map(i => `<button type="button" class="pchip ${gc.ids.includes(i) && (g.who || []).length ? 'on' : !(g.who || []).length ? 'on' : ''} ${teamOf(i) ? 't' + teamOf(i) : ''}" data-act="gameWho" data-g="${g.id}" data-p="${i}">${esc(short(c.name(i)))}</button>`).join('')}</div>
    <div class="row" style="margin-top:6px"><button type="button" class="ghost" data-act="gameWhoAll" data-g="${g.id}">Everyone</button>${groups.map(k => `<button type="button" class="ghost" data-act="gameWhoGroup" data-g="${g.id}" data-v="${k}">Group ${k}</button>`).join('')}</div></div>`;
}

// Circles for under par (two for eagle or better), squares for over (two for double bogey or worse)
const markKind = (g, par) => { const d = g - par; return d <= -2 ? 'eagle' : d === -1 ? 'birdie' : d === 1 ? 'bogey' : d >= 2 ? 'dbl' : ''; };
const toParWord = (g, par) => { const d = g - par; return d === 0 ? 'Par' : (d < 0 ? '−' : '+') + Math.abs(d) + ' · ' + (d <= -3 ? 'Albatross' : d === -2 ? 'Eagle' : d === -1 ? 'Birdie' : d === 1 ? 'Bogey' : d === 2 ? 'Double' : d === 3 ? 'Triple' : 'Bogey+'); };
function scoreMark(g, par) {
  if (g == null) return '';
  return `<span class="mk ${markKind(g, par)}">${g}</span>`;
}
// GPS on the scoring screen: one tap for yards to the green, two taps to measure a drive (only while you press)
const gps = { holes: null, center: null, busy: '', msg: '', last: null, drive: null };
const gpsYards = (a, b) => { const t = x => x * Math.PI / 180, dl = t(b[0] - a[0]), dn = t(b[1] - a[1]);
  const h = Math.sin(dl / 2) ** 2 + Math.cos(t(a[0])) * Math.cos(t(b[0])) * Math.sin(dn / 2) ** 2; return Math.round(2 * 6371000 * Math.asin(Math.sqrt(h)) * 1.09361); };
function gpsPos() {
  return new Promise((ok, no) => { if (!navigator.geolocation) return no(new Error("This phone or browser can't share its location."));
    navigator.geolocation.getCurrentPosition(p => ok({ at: [p.coords.latitude, p.coords.longitude], acc: Math.round((p.coords.accuracy || 0) * 1.09361) }),
      e => no(new Error(e.code === 1 ? "Location is off for Strokes. Allow it in your phone's settings to use GPS." : "Couldn't get a GPS fix. Try again in a few seconds.")),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }); });
}
async function gpsCheck() {
  const h = R().hole; gps.busy = 'check'; gps.msg = ''; render();
  try {
    const me = await gpsPos();
    if (!gps.holes || gpsYards(gps.center, me.at) > 1600) {
      const la = Math.round(me.at[0] * 200) / 200, ln = Math.round(me.at[1] * 200) / 200;
      const els = await osmQuery(`[out:json][timeout:25];way["golf"~"^(hole|green)$"](around:2000,${la},${ln});out geom;`, `strokes-greens:${la},${ln}`, 30 * 864e5);
      gps.holes = osmHoles(els); gps.center = me.at;
    }
    const cands = gps.holes.filter(x => x.ref === h + 1 && x.green).sort((a, b) => Math.min(gpsYards(me.at, a.green), gpsYards(me.at, a.tee || a.green)) - Math.min(gpsYards(me.at, b.green), gpsYards(me.at, b.tee || b.green)));
    const x = cands[0];
    if (!x || gpsYards(me.at, x.green) > 900) gps.last = { h, none: true, acc: me.acc };
    else gps.last = { h, mid: gpsYards(me.at, x.green), front: x.front ? gpsYards(me.at, x.front) : null, back: x.back ? gpsYards(me.at, x.back) : null, acc: me.acc, t: Date.now() };
  } catch (e) { gps.msg = e.message; }
  gps.busy = ''; render();
}
async function gpsDrive() {
  const h = R().hole; gps.busy = 'drive'; gps.msg = ''; render();
  try {
    const me = await gpsPos();
    if (!gps.drive || gps.drive.h !== h) { gps.drive = { h, start: me.at, acc: me.acc }; gps.busy = ''; return render(); }
    const yds = gpsYards(gps.drive.start, me.at); gps.drive = null; gps.busy = '';
    if (yds < 30 || yds > 450) { gps.msg = `That measured ${yds} yds, which doesn't look like a drive. Mark the tee again to retry.`; return render(); }
    // goes through the normal tap path so scorekeepers on other phones get it too
    const b = document.createElement('button'); b.hidden = true; b.dataset.act = 'driveSet'; b.dataset.v = yds; $('#view').appendChild(b); b.click(); b.remove();
  } catch (e) { gps.busy = ''; gps.msg = e.message; render(); }
}
function gpsCard(h, par) {
  const L = gps.last && gps.last.h === h ? gps.last : null, d = gps.drive && gps.drive.h === h ? gps.drive : null;
  return `<div class="gpsbox">
    ${L && !L.none ? `<div class="gpsnums"><div><small>Front</small><b>${L.front ?? '–'}</b></div><div class="mid"><small>Middle</small><b>${L.mid}</b></div><div><small>Back</small><b>${L.back ?? '–'}</b></div></div>
      <p class="hint" style="margin:4px 0 0;text-align:center">Yards to the green · GPS within about ${L.acc || '?'} yds</p>` : ''}
    ${L && L.none ? `<p class="hint" style="margin:0 0 6px">Hole ${h + 1} isn't on the course map near you yet, so there's no yardage for it.</p>` : ''}
    ${d ? `<p class="gpsdrive">Drive started at the tee. Walk to your ball, then tap <b>Mark My Ball</b>.</p>` : ''}
    <div class="row" style="justify-content:center">
      <button data-act="gpsCheck" ${gps.busy ? 'disabled' : ''}>${gps.busy === 'check' ? 'Finding You…' : L ? 'Check Again' : 'Check Distance'}</button>
      ${par !== 3 ? `<button data-act="gpsDrive" class="${d ? 'pri' : ''}" ${gps.busy ? 'disabled' : ''}>${gps.busy === 'drive' ? 'Finding You…' : d ? 'Mark My Ball' : 'Drive Distance'}</button>${d ? '<button class="linkish" data-act="gpsDriveCancel">Cancel</button>' : ''}` : ''}
    </div>
    ${gps.msg ? `<p class="hint" style="margin:6px 0 0;text-align:center">${esc(gps.msg)}</p>` : ''}
  </div>`;
}
// Optional on each hole: closest to the pin (par 3) or longest drive (par 4 and 5). Feeds the course page's hole records.
function holeStatBox(c, vis, h, par) {
  const p3 = par === 3, who = pickOf('h:p:' + h), val = pickOf('h:v:' + h), lbl = p3 ? 'Closest to the Pin' : 'Longest Drive';
  return `<details class="hstat" ${who ? 'open' : ''}><summary>${lbl}${who ? `: ${esc(short(c.name(who) || ''))}${val ? ` · ${esc(val)} ${p3 ? 'ft' : 'yds'}` : ''}` : ' (optional)'}</summary>
    <div class="row" style="margin-top:6px">${vis.map(i => `<button type="button" data-act="hsPick" data-pick="${i}" class="small ${who === i ? 'on' : ''}" aria-pressed="${who === i}">${esc(short(c.name(i)))}</button>`).join('')}</div>
    ${who ? `<div class="row" style="margin-top:8px;align-items:flex-end"><label class="f" style="flex:0 1 140px">${p3 ? 'Feet from the pin' : 'Yards'}<input id="hsVal" type="number" inputmode="numeric" min="1" max="999" value="${esc(val || '')}" placeholder="${p3 ? '8' : '275'}"></label><button type="button" data-act="hsSave">Save</button></div>` : ''}
  </details>`;
}
function playParts() {
  const c = makeCtx(), r = R(), h = r.hole;
  const par = r.pars[h], si = r.si[h], { results } = runAll(c);
  const vg = curGroup(c), vis = isMulti() && vg !== 'all' ? c.ids.filter(i => groupOf(i) === vg) : c.ids;
  const visDone = x => vis.length > 0 && vis.every(i => gross(i, x) != null);
  const mine = x => x.gc && x.gc.ids.every(i => vis.includes(i));
  const wolves = results.filter(x => !x.bad && x.g.type === 'wolf' && mine(x)), bbbs = results.filter(x => !x.bad && x.g.type === 'bbb' && mine(x));
  const side = (from, to, i) => sum(HOLES.slice(from, to).map(x => gross(i, x)));
  const entry = `
  <section class="card">
    ${S.sample ? '<p class="hint" style="margin:0 0 10px">Sample round in progress. Scroll down and tap Discard round to start your own.</p>' : ''}
    <div class="holehead">
      <button class="step" data-act="go" data-h="${h - 1}" ${h === 0 ? 'disabled' : ''} aria-label="Previous hole">‹</button>
      <div><span class="hn">Hole ${h + 1}</span><span class="hm">Par ${par}${r.tees[r.teeIdx]?.holes ? ` · ${r.tees[r.teeIdx].holes[h]} yds` : ''} · SI ${si}</span></div>
      <button class="step" data-act="go" data-h="${h + 1}" ${h === 17 ? 'disabled' : ''} aria-label="Next hole">›</button>
    </div>
    ${isMulti() ? `<div class="seg grpseg" role="tablist" aria-label="Group">${Array.from({ length: r.groupN || 2 }, (_, k) => k + 1).concat(['all']).map(k =>
      `<button role="tab" data-act="grp" data-v="${k}" class="${vg === k ? 'on' : ''}" aria-selected="${vg === k}">${k === 'all' ? 'All' : 'Group ' + k}</button>`).join('')}</div>` : ''}
    <div class="dots">${HOLES.map(x => `<button data-act="go" data-h="${x}" class="${x === h ? 'cur' : visDone(x) ? 'done' : ''}" aria-label="Hole ${x + 1}">${x + 1}</button>`).join('')}</div>
    ${vis.some(i => gross(i, h) == null) ? '<p class="hint parhint">Scores start at par. Tap − or + to change one; Next Hole keeps par for anyone you didn\'t change.</p>' : ''}
    ${vis.map(i => { const st = strokesOn(c.hcp[i], si), g = gross(i, h), t = teeOf(i); return `<div class="prow">
      <div><b>${teamOf(i) ? `<span class="tdot t${teamOf(i)}" title="Team ${teamOf(i)}"></span>` : ''}${esc(c.name(i))}</b><small>${rowNote(i, t, h, st, g)}</small></div>
      <button class="step" data-act="sc" data-p="${i}" data-d="-1" aria-label="${esc(c.name(i))}: one better">−</button>
      <button type="button" class="scnum ${g == null ? 'pend' : ''}" data-act="scPar" data-p="${i}" aria-label="${esc(c.name(i))}: ${g == null ? `par ${par}, not saved yet. Tap to keep par` : `${g}, ${toParWord(g, par)}`}">
        <output aria-live="polite"><span class="mk big ${markKind(g ?? par, par)}">${g ?? par}</span></output><small>${toParWord(g ?? par, par)}</small></button>
      <button class="step" data-act="sc" data-p="${i}" data-d="1" aria-label="${esc(c.name(i))}: one worse">+</button></div>`; }).join('')}
    ${wolves.map(x => { const ids = x.gc.ids, wolf = ids[h % 4], pick = wolfPick(x.g, h); return `<div class="wolf"><b>${esc(c.name(wolf))} is the Wolf.</b> Pick a partner or go alone:
      <div class="row" style="margin-top:8px">${ids.filter(i => i !== wolf).map(i =>
        `<button data-act="wolf" data-g="${x.g.id}" data-pick="${i}" class="${pick === i ? 'on' : ''}">${esc(c.name(i))}</button>`).join('')}
        <button data-act="wolf" data-g="${x.g.id}" data-pick="lone" class="${pick === 'lone' ? 'on' : ''}">Lone Wolf (×2)</button></div></div>`; }).join('')}
    ${bbbs.map(x => `<div class="wolf"><b>Bingo Bango Bongo</b>${BBB.map(k => { const cur = pickOf(`b:${x.g.id}:${h}:${k}`); return `
      <div style="margin-top:8px"><span class="hint" style="margin:0">${BBB_LABEL[k]}</span>
      <div class="row" style="margin-top:4px">${x.gc.ids.map(i => `<button data-act="bbb" data-g="${x.g.id}" data-k="${k}" data-pick="${i}" class="${cur === i ? 'on' : ''}">${esc(short(c.name(i)))}</button>`).join('')}</div></div>`; }).join('')}</div>`).join('')}
    ${gpsCard(h, par)}
    ${holeStatBox(c, vis, h, par)}
    <div class="row" style="margin-top:14px">
      ${h > 0 ? `<button data-act="go" data-h="${h - 1}">← Last Hole</button>` : ''}
      ${h < 17 ? `<button class="pri end" data-act="go" data-fill="1" data-h="${h + 1}">Next Hole →</button>` : `<button class="pri end" data-act="go" data-fill="1" data-h="18">See Results &amp; Pay →</button>`}
    </div>
  </section>`;
  const live = `
  <section class="card">
    <h2>Live</h2>
    <ul class="live">${results.map(x => `<li><b>${GAMES[x.g.type].name}${x.gc && x.gc.ids.length < c.ids.length ? ` <span class="hint" style="margin:0">(${x.gc.ids.map(i => esc(short(c.name(i)))).join(', ')})</span>` : ''}:</b> ${x.bad ? esc(x.need) : esc(x.line)}</li>`).join('') || '<li>No games set up.</li>'}</ul>
  </section>`;
  const card = `
  <section class="card">
    <h2>Scorecard</h2>
    <div class="scroll"><table class="sc">
      <tr><th class="nm">Hole</th>${HOLES.slice(0, 9).map(x => `<th>${x + 1}</th>`).join('')}<th class="sub">Out</th>${HOLES.slice(9).map(x => `<th>${x + 1}</th>`).join('')}<th class="sub">In</th><th class="sub">Tot</th><th class="sub">Net</th></tr>
      <tr><th class="nm">Par</th>${r.pars.slice(0, 9).map(p => `<th>${p}</th>`).join('')}<th class="sub">${sum(r.pars.slice(0, 9))}</th>${r.pars.slice(9).map(p => `<th>${p}</th>`).join('')}<th class="sub">${sum(r.pars.slice(9))}</th><th class="sub">${sum(r.pars)}</th><th class="sub"></th></tr>
      ${[...c.ids].sort((a, b) => groupOf(a) - groupOf(b)).map(i => { const cell = x => { const st = strokesOn(c.hcp[i], r.si[x]); return `<td>${scoreMark(gross(i, x), r.pars[x])}${st > 0 ? `<sup>${'•'.repeat(st)}</sup>` : ''}</td>`; };
        const tot = side(0, 18, i), netTot = sum(HOLES.filter(x => gross(i, x) != null).map(x => c.net(i, x)));
        return `<tr><td class="nm">${isMulti() ? `<span class="hint" style="margin:0">G${groupOf(i)}</span> ` : ''}${teamOf(i) ? `<span class="tdot t${teamOf(i)}"></span>` : ''}${esc(c.name(i))}</td>${HOLES.slice(0, 9).map(cell).join('')}<td class="sub">${side(0, 9, i) || ''}</td>${HOLES.slice(9).map(cell).join('')}<td class="sub">${side(9, 18, i) || ''}</td><td class="sub">${tot || ''}</td><td class="sub">${tot ? netTot : ''}</td></tr>`; }).join('')}
    </table></div>
    <p class="hint">Circle = birdie, double circle = eagle, square = bogey, double square = double bogey or worse. Dots mark handicap strokes.</p>
  </section>`;
  return { entry, live, card };
}

// The small line under each name on the scoring screen: tee and yards, strokes, net score (or "one ball" for a pair)
function rowNote(i, t, h, st, g) {
  const yds = t.holes ? `${esc(t.name.replace(/ \((M|W)\)$/, ''))} ${t.holes[h]} yds` : '';
  if ((R().alias || {})[i]) return ['One ball for the pair', yds].filter(Boolean).join(' · ');
  const strokes = st > 0 ? `<span class="strk">${'●'.repeat(st)}</span> gets ${st}` : st < 0 ? 'gives 1' : 'no stroke';
  return [yds, strokes].filter(Boolean).join(' · ') + (g != null && st ? ` · net ${g - st}` : '');
}
