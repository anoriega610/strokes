// Strokes · Chat: league group chats and friend-to-friend messages. In the iPhone app only.
// Part of the app script, loaded in order by index.html (all files share one scope).
// Apple's rules for apps where people talk to each other: report any message, block anyone, and a filter on what
// can be sent (the server refuses messages with banned words). Messages refresh every few seconds while open.
const isApp = () => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch (_) { return false; } };
const chat = { threads: null, msgs: {}, err: '', busy: false, timer: null, blocked: null, note: '' };
const dmThread = other => 'D:' + [cloud.user.id, other].sort().join(':');
const dmOther = t => t.split(':').slice(1).find(x => x !== cloud.user?.id);
function threadTitle(t) {
  if (t.startsWith('L:')) return (social.leagues || []).find(L => L.id === t.slice(2))?.name || 'League chat';
  return nameOf(dmOther(t)) || 'Friend';
}
function senderName(t, u) {
  if (u === cloud.user?.id) return 'You';
  const L = t.startsWith('L:') && (social.leagues || []).find(x => x.id === t.slice(2));
  return nameOf(u) || L?.members?.find(m => m.id === u)?.display_name || 'Member';
}
async function loadThreads() {
  if (!cloud.user || !isApp()) return;
  const [{ data, error }, bl] = await Promise.all([cloud.sb.rpc('chat_threads'), cloud.sb.from('chat_blocks').select('blocked')]);
  if (error) { chat.threadsMissing = true; return; }
  chat.threads = data || []; chat.blocked = new Set((bl.data || []).map(x => x.blocked));
  if (['social', 'chat'].includes(route())) bgRender();
}
async function loadMsgs(t) {
  const { data, error } = await cloud.sb.from('chat_messages').select('*').eq('thread', t).order('created_at', { ascending: false }).limit(100);
  if (error) { chat.err = "Couldn't load messages. Pull to refresh in a moment."; return; }
  const before = (chat.msgs[t] || []).length; chat.msgs[t] = (data || []).reverse(); chat.err = '';
  if (route() === 'chat' && routeArg() === t) { bgRender(); if (chat.msgs[t].length !== before) setTimeout(() => { const l = $('#chatList'); if (l) l.scrollTop = l.scrollHeight; }, 30); markRead(t); }
}
async function markRead(t) { await cloud.sb.from('chat_reads').upsert({ user_id: cloud.user.id, thread: t, read_at: new Date().toISOString() }); const x = (chat.threads || []).find(y => y.thread === t); if (x) x.unread = 0; }
async function sendMsg(t) {
  const el = $('#chatBody'), body = (el?.value || '').trim(); if (!body || chat.busy) return;
  chat.busy = true; chat.err = '';
  const { error } = await cloud.sb.from('chat_messages').insert({ thread: t, body: body.slice(0, 1000) });
  chat.busy = false;
  if (error) { chat.err = /language/i.test(error.message || '') ? error.message : /row-level|policy|RLS/i.test(error.message || '') ? "This message couldn't be sent. You may no longer be friends, or one of you blocked the other." : "Couldn't send. Try again."; return render(); }
  el.value = ''; el.defaultValue = ''; loadMsgs(t); loadThreads();
}
async function reportMsg(mid, t) {
  const m = (chat.msgs[t] || []).find(x => x.id === mid); if (!m) return;
  await cloud.sb.from('chat_reports').insert({ message_id: m.id, sender: m.sender, body: m.body, reason: 'Reported from the app' });
  chat.note = 'Thanks. The message was reported and will be reviewed within 24 hours. You can also block this person.'; render();
}
async function setBlock(u, on) {
  if (on) await cloud.sb.from('chat_blocks').insert({ blocker: cloud.user.id, blocked: u });
  else await cloud.sb.from('chat_blocks').delete().eq('blocker', cloud.user.id).eq('blocked', u);
  chat.note = on ? "Blocked. You won't see their messages, and they can't message you." : 'Unblocked.';
  await loadThreads(); const t = routeArg(); if (t) loadMsgs(t); render();
}
// Keep the open thread fresh; stop when you leave it
function chatPoll() {
  clearInterval(chat.timer); chat.timer = null;
  if (route() === 'chat' && cloud.user && isApp()) { const t = routeArg(); loadMsgs(t); chat.timer = setInterval(() => { if (route() === 'chat' && routeArg() === t && !document.hidden) loadMsgs(t); else chatPoll(); }, 4000); }
  else if (route() === 'social' && cloud.user && isApp()) loadThreads();
}
window.addEventListener('hashchange', () => { chat.note = ''; chat.err = ''; chatPoll(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) chatPoll(); });

const appOnly = what => `<p class="hint" style="margin:0">${what} is in the Strokes iPhone app.</p>`;
// Social tab: your conversations, newest first, with unread counts
function messagesCard() {
  if (!cloud.user) return '';
  if (!isApp()) return `<section class="card"><h2>Messages</h2>${appOnly('Chat with friends and your leagues')}</section>`;
  if (chat.threads == null) { if (!chat.loading) { chat.loading = true; loadThreads().finally(() => { chat.loading = false; }); } return '<section class="card"><h2>Messages</h2><p class="hint" style="margin:0">Loading…</p></section>'; }
  const ts = [...chat.threads].sort((a, b) => String(b.last_at || '').localeCompare(String(a.last_at || '')));
  const talked = new Set(ts.filter(x => x.thread.startsWith('D:')).map(x => dmOther(x.thread)));
  const fresh = social.friends.filter(f => !talked.has(f.id) && !chat.blocked?.has(f.id)).slice(0, 8);
  const unread = ts.reduce((a, x) => a + (x.unread || 0), 0);
  return `<section class="card"><div class="row"><h2 style="margin:0">Messages</h2>${unread ? `<span class="chip good end">${unread} new</span>` : ''}</div>
    ${ts.length ? `<ul class="list chatlist">${ts.map(x => `<li><a class="chatrow" href="#chat/${esc(x.thread)}"><span class="mono" aria-hidden="true">${x.thread.startsWith('L:') ? '⛳' : esc((threadTitle(x.thread) || '?')[0].toUpperCase())}</span>
      <span class="pinfo"><b>${esc(threadTitle(x.thread))}</b><small>${x.last_body ? `${esc(senderName(x.thread, x.last_sender))}: ${esc(x.last_body.slice(0, 60))}` : 'No messages yet'}</small></span>${x.unread ? `<span class="chatdot" aria-label="${x.unread} unread">${x.unread}</span>` : ''}</a></li>`).join('')}</ul>`
      : '<p class="hint" style="margin:0 0 6px">No conversations yet.</p>'}
    ${fresh.length ? `<p class="hint" style="margin:10px 0 6px">Message a friend</p><div class="row">${fresh.map(f => `<a class="btn ghost small" href="#chat/${esc(dmThread(f.id))}">${esc(short(f.display_name || 'Friend'))}</a>`).join('')}</div>` : ''}
  </section>`;
}
function viewChat() {
  const t = routeArg();
  if (!cloud.user) return `<section class="card"><h2>Messages</h2><p class="hint">Sign in to chat.</p><a class="btn pri" href="#account">Sign In</a></section>`;
  if (!isApp()) return `<section class="card"><a class="btn ghost small" href="#social">← Social</a><h2 style="margin-top:10px">Messages</h2>${appOnly('Chat')}</section>`;
  const dm = t.startsWith('D:'), other = dm ? dmOther(t) : null, blocked = other && chat.blocked?.has(other);
  const ms = chat.msgs[t];
  if (!ms && !chat.err) setTimeout(() => chatPoll(), 0);
  const day = d => new Date(d).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }), tm = d => new Date(d).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  let lastDay = '';
  return `<section class="card chathead"><div class="row"><a class="btn ghost small" href="${t.startsWith('L:') ? '#leagues/' + esc(t.slice(2)) : '#social'}">← Back</a>
      <h1 style="margin:0;flex:1 1 auto;font-size:22px">${esc(threadTitle(t))}</h1>
      ${dm ? `<button class="linkish" data-act="chatBlock" data-u="${esc(other)}" data-on="${blocked ? '' : '1'}">${blocked ? 'Unblock' : 'Block'}</button>` : ''}</div>
    ${chat.note ? `<p class="hint" style="margin:8px 0 0">${esc(chat.note)} <button class="linkish" data-act="chatNoteOk">OK</button></p>` : ''}</section>
  <section class="card chatbox"><div id="chatList" class="chatmsgs" aria-live="polite">
    ${!ms ? '<p class="hint">Loading…</p>' : !ms.length ? `<p class="hint">${dm ? 'Say hi.' : 'Start the league chat: tee times, trash talk, who owes who.'}</p>`
      : ms.map(m => { const mine = m.sender === cloud.user.id, d = day(m.created_at), sep = d !== lastDay ? `<p class="chatday">${esc(d)}</p>` : ''; lastDay = d;
        return `${sep}<div class="msg ${mine ? 'mine' : ''}">${!mine && !dm ? `<small class="msender">${esc(senderName(t, m.sender))}</small>` : ''}<p>${esc(m.body)}</p>
          <small class="meta">${esc(tm(m.created_at))}${mine ? '' : ` · <button class="linkish" data-act="chatReport" data-m="${esc(m.id)}">Report</button>`}</small></div>`; }).join('')}
  </div>
  ${blocked ? '<p class="hint">You blocked this person. Unblock to message them.</p>' : `<form id="chatForm" class="chatform"><textarea id="chatBody" rows="1" maxlength="1000" placeholder="Message" aria-label="Message"></textarea><button class="pri" type="submit" ${chat.busy ? 'disabled' : ''}>Send</button></form>`}
  ${chat.err ? `<p class="warn">${esc(chat.err)}</p>` : ''}
  <p class="hint" style="margin:8px 0 0">Be decent: report anything abusive and it's reviewed within 24 hours. See the <a href="#terms">Terms</a>.</p></section>`;
}
