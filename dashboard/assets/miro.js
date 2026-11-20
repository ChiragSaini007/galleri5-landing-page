/* Miro Chat: full-page, cross-dashboard assistant. Ask anything, get insights, charts and reports.
   Answers come from G.merlin.answer(q, { scope: 'all', ctx }), served by assets/miro-engine.js.
   A reply is { text, blocks, actions, cites, scope, note, suggest, ctx, report }. To go live, return the same shape from a backend model. */
(function (G) {
  var esc = G.esc;
  var K = G.miro = {};
  var threads = G.store.get('miro_threads', []), cur = null, busy = false, built = false, actStore = {}, timer = null, filter = '';
  var save = function () { G.store.set('miro_threads', threads.slice(0, 30)); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var GROUPS = [
    { t: 'Get insights', q: ['What changed this week across everything?', 'Why did sentiment dip?', 'What trends should we join?', 'How do AI assistants describe us?'] },
    { t: 'Compare and decide', q: ['How do I compare with Auréa?', 'Which campaign is behind plan?', 'Who leads share of voice and who leads AI answers?', 'Which creator should I rebook?'] },
    { t: 'Build and track', q: ['Build a weekly exec report', 'Competitor teardown, last 90 days', 'Chart my views by week', 'Alert me if sentiment drops 5 points'] }
  ];

  function follow(a) {
    if (a.suggest && a.suggest.length) return a.suggest;
    if (a.report) return ['Make it for ' + (a.report.platform === 'ig' ? 'YouTube' : 'Instagram'), 'Add share of voice', 'What should I highlight in this?'];
    if (/Alerts/.test(a.src || '')) return ['Which alerts are critical?', 'Alert me if sentiment drops 5 points'];
    return ['What should we do next?', 'Build a report from this', 'Alert me if this changes'];
  }

  /* ---------- page ---------- */
  function render(host) {
    /* no filters in the top bar here: Miro starts from a fixed scope (in memory only) and reads changes from the question */
    G.state.platform = 'ig'; G.state.range = 30;
    if (built && host.querySelector('.mc')) { ctxChips(); consumeHash(); return; }
    built = true;
    host.innerHTML = '<div class="mc-bar"><div class="mc-id"><span class="orb">' + G.ico('spark') + '</span><div><b>Miro</b><small>Your brand intelligence assistant</small></div></div><div class="actions"><button class="btn sm ghost mc-hist" id="mc-hist">' + G.ico('list') + 'History</button><button class="btn sm ghost" id="mc-copy">' + G.ico('file') + 'Copy chat</button><button class="btn sm" id="mc-new">' + G.ico('plus') + 'New chat</button></div></div>' +
      '<div class="mc"><aside class="mc-side" id="mc-side"></aside><section class="mc-main"><div class="mc-msgs" id="mc-msgs" aria-live="polite"></div>' +
      '<form class="mc-in" id="mc-form"><input id="mc-input" placeholder="Ask anything about your brand…" aria-label="Ask Miro" autocomplete="off"><button class="mc-send" type="submit" id="mc-send" aria-label="Send">' + G.ico('send') + '</button></form><div class="mc-ctx" id="mc-ctx"></div></section></div>';
    $('#mc-new').onclick = function () { cur = null; paint(); $('#mc-input').focus(); $('.mc-side').classList.remove('open'); };
    $('#mc-hist').onclick = function () { $('#mc-side').classList.toggle('open'); };
    $('#mc-copy').onclick = copyChat;
    $('#mc-form').onsubmit = function (e) { e.preventDefault(); if (busy) { stop(); return; } var i = $('#mc-input'), v = i.value.trim(); i.value = ''; if (v) ask(v); };
    document.addEventListener('keydown', function (e) { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); var i = $('#mc-input'); if (i) i.focus(); } });
    paint(); ctxChips(); consumeHash();
  }
  function consumeHash() {
    var q = G.qs().q; if (!q) return;
    history.replaceState(null, '', location.pathname + location.search);
    ask(q);
  }
  function ctxChips() {
    var el = $('#mc-ctx'); if (!el) return;
    el.innerHTML = 'Using <b>' + G.platName(G.state.platform) + '</b> · last <b>' + G.state.range + ' days</b>. Say “on YouTube” or “last 7 days” to change it.';
  }

  /* ---------- history sidebar ---------- */
  function paintSide() {
    var side = $('#mc-side'), list = threads.filter(function (t) { return !filter || (t.title + ' ' + t.items.map(function (i) { return i.q; }).join(' ')).toLowerCase().indexOf(filter) > -1; });
    side.innerHTML = '<input class="mc-search" id="mc-search" placeholder="Search chats" aria-label="Search chats" value="' + esc(filter) + '"><div class="lbl">Recent chats</div>' +
      (list.length ? list.map(function (t) { return '<div class="mc-th ' + (cur && cur.id === t.id ? 'on' : '') + '" data-id="' + t.id + '"><span title="' + esc(t.title) + '">' + esc(t.title) + '</span><button data-rn="' + t.id + '" title="Rename" aria-label="Rename chat">✎</button><button data-rm="' + t.id + '" title="Delete" aria-label="Delete chat">✕</button></div>'; }).join('') : '<div class="muted" style="padding:6px 10px;font-size:12.5px">' + (filter ? 'No chats match.' : 'Your chats will appear here.') + '</div>') +
      (threads.length ? '<button class="btn sm ghost danger" id="mc-clear" style="margin-top:10px">Clear all chats</button>' : '');
    $('#mc-search').oninput = function (e) { filter = e.target.value.toLowerCase(); var pos = e.target.selectionStart; paintSide(); var s = $('#mc-search'); s.focus(); s.setSelectionRange(pos, pos); };
    $$('.mc-th', side).forEach(function (el) { el.onclick = function (e) { if (e.target.dataset.rm || e.target.dataset.rn) return; open(el.dataset.id); $('#mc-side').classList.remove('open'); }; });
    $$('[data-rm]', side).forEach(function (b) { b.onclick = function () { threads = threads.filter(function (t) { return t.id !== b.dataset.rm; }); if (cur && cur.id === b.dataset.rm) cur = null; save(); paint(); }; });
    $$('[data-rn]', side).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); rename(b.dataset.rn); }; });
    var cl = $('#mc-clear'); if (cl) cl.onclick = function () { G.confirm('Delete all ' + threads.length + ' chats? This cannot be undone.', function () { threads = []; cur = null; save(); paint(); }, 'Delete all'); };
  }
  function rename(id) {
    var t = threads.filter(function (x) { return x.id === id; })[0], el = $('.mc-th[data-id="' + id + '"] span'); if (!t || !el) return;
    var i = document.createElement('input'); i.value = t.title; i.className = 'mc-rename'; i.setAttribute('aria-label', 'Chat name'); el.replaceWith(i); i.focus(); i.select();
    var done = function () { t.title = i.value.trim() || t.title; save(); paintSide(); };
    i.onblur = done; i.onkeydown = function (e) { if (e.key === 'Enter') i.blur(); if (e.key === 'Escape') { i.value = t.title; i.blur(); } }; i.onclick = function (e) { e.stopPropagation(); };
  }

  /* ---------- conversation ---------- */
  function dock(inline) {
    var f = $('#mc-form'), c = $('#mc-ctx'), main = $('.mc-main'); if (!f || !c || !main) return;
    var slot = inline ? $('#mc-slot') : null;
    if (slot) { slot.appendChild(f); slot.appendChild(c); } else { main.appendChild(f); main.appendChild(c); }
    f.classList.toggle('inline', !!slot); c.classList.toggle('inline', !!slot);
  }
  function paint() {
    paintSide();
    var box = $('#mc-msgs'); actStore = {};
    dock(false);
    if (!cur) { empty(box); dock(true); var i0 = $('#mc-input'); if (i0) i0.focus(); return; }
    box.innerHTML = '';
    cur.items.forEach(function (it, i) {
      addMe(it.q, i === cur.items.length - 1);
      if (i < cur.items.length - 1) { var d = document.createElement('div'); d.className = 'msg ai snap'; d.innerHTML = it.html || '<div class="t muted">Answer not saved.</div>'; d.insertAdjacentHTML('beforeend', '<div class="mc-asof">As of ' + new Date(it.t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</div>'); box.appendChild(d); }
      else { var r = safeAnswer(it.q, it.ctxBefore); addAi(r, true, it); }
    });
    box.scrollTop = box.scrollHeight;
  }
  function empty(box) {
    var n = G.miroEngine ? G.miroEngine.noticed() : [], hr = new Date().getHours(), greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    var picks = [['What changed this week across everything?', 'spark'], ['Build a weekly exec report', 'file'], ['How do I compare with Auréa?', 'swap'], ['Which campaign is behind plan?', 'target'], ['What trends should we join?', 'bolt'], ['How do AI assistants describe us?', 'chat']];
    box.innerHTML = '<div class="mc-hero"><div class="orb">' + G.ico('spark') + '</div><h2>' + greet + '.<br>What would you like to know?</h2><div id="mc-slot"></div>' +
      '<div class="mc-picks">' + picks.map(function (q) { return '<button data-q="' + esc(q[0]) + '"><i>' + G.ico(q[1]) + '</i>' + esc(q[0]) + '</button>'; }).join('') + '</div>' +
      (n.length ? '<div class="mc-lbl">Miro noticed</div><div class="mc-noticed">' + n.map(function (x) { return '<button class="' + (x.tone || '') + '" data-q="' + esc(x.q) + '"><i></i><em>' + esc(x.area) + '</em><b>' + x.t + '</b><span>' + (x.d || '') + '</span></button>'; }).join('') + '</div>' : '') + '</div>';
    $$('[data-q]', box).forEach(function (b) { b.onclick = function () { ask(b.dataset.q); }; });
  }
  function open(id) { cur = threads.filter(function (t) { return t.id === id; })[0] || null; paint(); }
  function safeAnswer(q, ctx) { try { return G.merlin.answer(q, { scope: 'all', ctx: ctx || null }); } catch (e) { return { text: 'Something went wrong while analysing that. Try rephrasing your question.', ctx: ctx || null }; } }
  function addMe(q, last) {
    var d = document.createElement('div'); d.className = 'msg me'; d.textContent = q;
    if (last) { var b = document.createElement('button'); b.className = 'mc-edit'; b.title = 'Edit and resend'; b.setAttribute('aria-label', 'Edit and resend'); b.textContent = '✎'; b.onclick = function () { editLast(); }; d.appendChild(b); }
    $('#mc-msgs').appendChild(d);
  }

  function blocksHtml(d, blocks) {
    (blocks || []).forEach(function (b) {
      if (typeof b === 'string') { d.insertAdjacentHTML('beforeend', b); return; }
      if (b && b.type === 'chart') { var w = document.createElement('div'), h = document.createElement('div'); w.className = 'blk'; w.appendChild(h); d.appendChild(w); G.chart[b.kind](h, b.spec); }
    });
  }
  function scopeChips(a) {
    if (!a.scope) return '';
    return '<div class="mc-scope"><span class="pill">' + G.platName(a.scope.platform) + '</span><span class="pill">last ' + a.scope.range + ' days</span></div>';
  }
  function addAi(a, last, item) {
    var id = 'm' + Math.random().toString(36).slice(2, 7), d = document.createElement('div'); d.className = 'msg ai';
    d.innerHTML = scopeChips(a) + '<div class="t">' + a.text + '</div>';
    /* tables wait behind "Show numbers" so the answer reads as a sentence first */
    var tables = [], rest = [];
    (a.blocks || []).forEach(function (b) { (typeof b === 'string' && b.indexOf('<table') > -1 && b.indexOf('<iframe') < 0 ? tables : rest).push(b); });
    blocksHtml(d, rest);
    if (tables.length) { var det = document.createElement('details'); det.className = 'mc-nums'; det.innerHTML = '<summary>Show numbers</summary>' + tables.join(''); d.appendChild(det); }
    if (a.note) d.insertAdjacentHTML('beforeend', '<div class="mc-note">' + esc(a.note) + '</div>');
    if (a.cites && a.cites.length) d.insertAdjacentHTML('beforeend', '<div class="src">Source: ' + a.cites.map(function (c) { return '<a href="' + esc(c.href) + '">' + esc(c.label) + '</a>'; }).join(' · ') + '</div>');
    else if (a.src) d.insertAdjacentHTML('beforeend', '<div class="src">Source: ' + a.src + '</div>');
    var snap = d.innerHTML;
    if (a.actions && a.actions.length) { var acts = document.createElement('div'); acts.className = 'acts'; a.actions.forEach(function (x, i) { actStore[id + i] = x.fn; var b = document.createElement('button'); b.className = 'btn sm'; b.textContent = x.label; b.onclick = function () { actStore[id + i](); }; acts.appendChild(b); }); d.appendChild(acts); }
    var tools = document.createElement('div'); tools.className = 'mc-tools';
    tools.innerHTML = '<button data-t="copy" title="Copy answer" aria-label="Copy answer">Copy</button>' + (last ? '<button data-t="regen" title="Answer again" aria-label="Answer again">Regenerate</button>' : '') + '<button data-t="up" title="Helpful" aria-label="Helpful">👍</button><button data-t="down" title="Not helpful" aria-label="Not helpful">👎</button>';
    d.appendChild(tools);
    $$('[data-t]', tools).forEach(function (b) { b.onclick = function () { tool(b.dataset.t, d, a, item, tools); }; });
    if (last) { var fu = document.createElement('div'); fu.className = 'mc-follow'; follow(a).slice(0, 4).forEach(function (q) { var b = document.createElement('button'); b.className = 'tag'; b.textContent = q; b.onclick = function () { ask(q); }; fu.appendChild(b); }); d.appendChild(fu); }
    $('#mc-msgs').appendChild(d);
    if (item) { item.html = stripFrames(snap); }
    var box = $('#mc-msgs'); box.scrollTop = box.scrollHeight;
    return d;
  }
  function stripFrames(html) { return html.replace(/<iframe[\s\S]*?<\/iframe>/g, '<div class="muted" style="font-size:12.5px">Report preview (generate it again to download).</div>'); }

  function tool(t, d, a, item, tools) {
    if (t === 'copy') { var txt = $$('.t, .blk, .mc-note', d).map(function (n) { return n.innerText; }).join('\n\n'); try { navigator.clipboard.writeText(txt); G.toast('Answer copied'); } catch (e) { G.toast('Could not copy'); } }
    else if (t === 'regen') { if (!cur || busy) return; var q = cur.items.pop().q; save(); paint(); ask(q); }
    else { var fb = G.store.get('miro_feedback', []); fb.unshift({ t: Date.now(), q: item && item.q, intent: a.intent, rating: t, unknown: !!a.unknown }); G.store.set('miro_feedback', fb.slice(0, 100)); tools.innerHTML = t === 'up' ? '<span class="muted">Thanks, noted.</span>' : '<span class="muted">Thanks. What was wrong?</span> <button data-r="wrong">Wrong answer</button><button data-r="missing">Missing data</button><button data-r="vague">Too vague</button>'; $$('[data-r]', tools).forEach(function (b) { b.onclick = function () { fb[0].reason = b.dataset.r; G.store.set('miro_feedback', fb); tools.innerHTML = '<span class="muted">Thanks, noted.</span>'; }; }); }
  }
  function editLast() {
    if (!cur || busy || !cur.items.length) return;
    var q = cur.items.pop().q; if (!cur.items.length) { threads = threads.filter(function (t) { return t !== cur; }); cur = null; } save(); paint(); var i = $('#mc-input'); i.value = q; i.focus();
  }
  function copyChat() {
    if (!cur) { G.toast('Nothing to copy yet'); return; }
    var txt = cur.title + '\n\n' + cur.items.map(function (it) { var tmp = document.createElement('div'); tmp.innerHTML = it.html || ''; return 'You: ' + it.q + '\nMiro: ' + (tmp.innerText || '').replace(/\n{3,}/g, '\n\n').trim(); }).join('\n\n');
    try { navigator.clipboard.writeText(txt); G.toast('Chat copied'); } catch (e) { G.toast('Could not copy'); }
  }

  /* ---------- asking ---------- */
  function setBusy(b) {
    busy = b; var s = $('#mc-send'); if (!s) return;
    s.innerHTML = b ? '■' : G.ico('send'); s.setAttribute('aria-label', b ? 'Stop' : 'Send'); s.title = b ? 'Stop' : 'Send';
  }
  function stop() { if (timer) clearTimeout(timer); timer = null; var ty = $('.msg.typing'); if (ty) ty.remove(); if (cur && cur.pending) { cur.items.pop(); cur.pending = false; if (!cur.items.length) { threads = threads.filter(function (t) { return t !== cur; }); cur = null; } save(); } setBusy(false); paint(); }
  function ask(q) {
    if (busy) return; setBusy(true);
    var ctxBefore = cur ? cur.ctx || null : null, fresh = !cur;
    var reply = safeAnswer(q, ctxBefore);
    if (!cur) { cur = { id: 't' + Date.now(), title: q.length > 42 ? q.slice(0, 40) + '…' : q, items: [], ctx: null }; threads.unshift(cur); }
    var item = { q: q, t: Date.now(), ctxBefore: ctxBefore, html: '' }; cur.items.push(item); cur.pending = true;
    if (fresh) { dock(false); $('#mc-msgs').innerHTML = ''; }
    $$('.mc-follow, .mc-tools [data-t="regen"]').forEach(function (n) { n.remove(); });
    addMe(q, true); $$('.msg.me .mc-edit').slice(0, -1).forEach(function (n) { n.remove(); });
    var ty = document.createElement('div'); ty.className = 'msg ai typing'; ty.innerHTML = '<div class="t muted">Reading ' + (reply.src ? esc(String(reply.src).replace(/<[^>]+>/g, '').split(' · ')[0]) : 'your dashboards') + '<span class="dots"><i></i><i></i><i></i></span></div>'; $('#mc-msgs').appendChild(ty);
    $('#mc-msgs').scrollTop = $('#mc-msgs').scrollHeight; paintSide();
    timer = setTimeout(function () {
      timer = null; ty.remove(); cur.pending = false; cur.ctx = reply.ctx || null;
      addAi(reply, true, item); save(); paintSide(); setBusy(false);
    }, 450);
  }
  K.render = render; K.ask = ask;
})(window.G5 = window.G5 || {});
