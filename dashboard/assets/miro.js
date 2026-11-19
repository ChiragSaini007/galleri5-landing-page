/* Miro Chat: full-page, cross-dashboard assistant. Ask anything, get insights, generate reports.
   Answers come from G.merlin.answer(q, { scope: 'all' }), the same seam the floating copilot uses.
   To go live, swap that call for a backend/LLM request that returns { text, blocks, actions, src }. */
(function (G) {
  var esc = G.esc;
  var K = G.miro = {};
  var threads = G.store.get('miro_threads', []), cur = null, busy = false, built = false, actStore = {};
  var save = function () { G.store.set('miro_threads', threads.slice(0, 30)); };

  var GROUPS = [
    { t: 'Get insights', q: ['What changed this week across everything?', 'Why did sentiment dip on this channel?', 'Which trends should we join?', 'How do AI assistants describe us?'] },
    { t: 'Compare & decide', q: ['Who is winning share of voice, and who is ahead in AI answers?', 'Which campaign is behind plan and which creators fix it?', 'Best creators for skincare by cost per view', 'Where are we behind rivals?'] },
    { t: 'Generate reports', q: ['Build a weekly exec report', 'Competitor teardown for the last 30 days', 'Trend opportunity brief for YouTube', 'AI visibility brief for leadership'] }
  ];

  function follow(a) {
    if (a.report) return ['Make it for ' + (a.report.platform === 'ig' ? 'YouTube' : 'Instagram'), 'Same report, last ' + (a.report.range === 30 ? 90 : 30) + ' days', 'What should I highlight in this?'];
    if (/Alerts/.test(a.src || '')) return ['Which alerts are critical?', 'Set up an alert for sentiment drops', 'Build a weekly exec report'];
    return ['What should we do next?', 'Build a report from this', 'Set up an alert for this'];
  }

  function render(host) {
    if (built && host.querySelector('.mc')) { ctx(); consumeHash(); return; }
    built = true;
    host.innerHTML = G.head({ crumbs: 'Ask · Miro Chat', title: 'Miro Chat', sub: 'Ask anything about your brand. Miro reads every dashboard, answers with numbers, and builds reports you can send.', actions: '<button class="btn sm" id="mc-new">' + G.ico('plus') + 'New chat</button>' }) +
      '<div class="mc"><aside class="mc-side" id="mc-side"></aside><section class="mc-main"><div class="mc-ctx" id="mc-ctx"></div><div class="mc-msgs" id="mc-msgs" aria-live="polite"></div>' +
      '<form class="mc-in" id="mc-form"><input id="mc-input" placeholder="Ask anything, or say “build a weekly exec report”…" aria-label="Ask Miro" autocomplete="off"><button class="btn primary" type="submit" aria-label="Send">' + G.ico('send') + '</button></form></section></div>';
    G.$('#mc-new', host).onclick = function () { cur = null; paint(); G.$('#mc-input').focus(); };
    G.$('#mc-form', host).onsubmit = function (e) { e.preventDefault(); var i = G.$('#mc-input'), v = i.value.trim(); i.value = ''; if (v) ask(v); };
    document.addEventListener('keydown', function (e) { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); var i = G.$('#mc-input'); if (i) i.focus(); } });
    paint(); ctx(); consumeHash();
  }
  function consumeHash() {
    var q = G.qs().q; if (!q) return;
    history.replaceState(null, '', location.pathname + location.search);
    ask(q);
  }
  function ctx() {
    var el = G.$('#mc-ctx'); if (!el) return;
    el.innerHTML = '<span class="pill accent">All dashboards</span><span class="pill">' + G.platName(G.state.platform) + '</span><span class="pill">Last ' + G.state.range + ' days</span><span class="grow"></span><span>Switch platform or range in the top bar to change what Miro uses.</span>';
  }
  function paintSide() {
    var side = G.$('#mc-side');
    side.innerHTML = '<div class="lbl">Recent chats</div>' + (threads.length ? threads.map(function (t) { return '<div class="mc-th ' + (cur && cur.id === t.id ? 'on' : '') + '" data-id="' + t.id + '"><span title="' + esc(t.title) + '">' + esc(t.title) + '</span><button data-rm="' + t.id + '" aria-label="Delete chat">✕</button></div>'; }).join('') : '<div class="muted" style="padding:6px 10px;font-size:12.5px">Your chats will appear here.</div>');
    G.$$('.mc-th', side).forEach(function (el) { el.onclick = function (e) { if (e.target.dataset.rm) return; open(el.dataset.id); }; });
    G.$$('[data-rm]', side).forEach(function (b) { b.onclick = function () { threads = threads.filter(function (t) { return t.id !== b.dataset.rm; }); if (cur && cur.id === b.dataset.rm) cur = null; save(); paint(); }; });
  }
  function paint() {
    paintSide();
    var box = G.$('#mc-msgs'); actStore = {};
    if (!cur) {
      box.innerHTML = '<div class="mc-hero"><div class="orb">' + G.ico('spark') + '</div><h2>What do you want to know?</h2><p>Miro answers across Brand, Campaigns, Competitors, Topics, Trends, Creators, LLM Insights and Alerts. No need to pick a dashboard first.</p><div class="mc-groups">' +
        GROUPS.map(function (g) { return '<div class="card"><div class="lbl">' + g.t + '</div>' + g.q.map(function (q) { return '<button data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div>'; }).join('') + '</div></div>';
      G.$$('[data-q]', box).forEach(function (b) { b.onclick = function () { ask(b.dataset.q); }; });
    } else {
      box.innerHTML = ''; cur.qs.forEach(function (q, i) { addMe(q); addAi(safeAnswer(q), i === cur.qs.length - 1); });
    }
    box.scrollTop = box.scrollHeight;
  }
  function open(id) { cur = threads.filter(function (t) { return t.id === id; })[0] || null; paint(); }
  function safeAnswer(q) { try { return G.merlin.answer(q, { scope: 'all' }); } catch (e) { return { text: 'Something went wrong while analysing that. Try rephrasing your question.' }; } }
  function addMe(q) { var d = document.createElement('div'); d.className = 'msg me'; d.textContent = q; G.$('#mc-msgs').appendChild(d); }
  function addAi(a, last) {
    var id = 'm' + Math.random().toString(36).slice(2, 7), d = document.createElement('div'); d.className = 'msg ai';
    d.innerHTML = '<div class="t">' + a.text + '</div>' + (a.blocks || []).join('') + (a.src ? '<div class="src">Source · ' + a.src + '</div>' : '') +
      ((a.actions && a.actions.length) ? '<div class="acts">' + a.actions.map(function (x, i) { actStore[id + i] = x.fn; return '<button class="btn sm" data-a="' + id + i + '">' + esc(x.label) + '</button>'; }).join('') + '</div>' : '') +
      (last ? '<div class="mc-follow">' + follow(a).map(function (q) { return '<button class="tag" data-f="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div>' : '');
    G.$('#mc-msgs').appendChild(d);
    G.$$('[data-a]', d).forEach(function (b) { b.onclick = function () { actStore[b.dataset.a](); }; });
    G.$$('[data-f]', d).forEach(function (b) { b.onclick = function () { ask(b.dataset.f); }; });
    var box = G.$('#mc-msgs'); box.scrollTop = box.scrollHeight;
  }
  function ask(q) {
    if (busy) return; busy = true;
    var fresh = !cur;
    if (!cur) { cur = { id: 't' + Date.now(), title: q.length > 42 ? q.slice(0, 40) + '…' : q, qs: [] }; threads.unshift(cur); }
    cur.qs.push(q); save();
    if (fresh) { G.$('#mc-msgs').innerHTML = ''; }
    G.$$('.mc-follow').forEach(function (n) { n.remove(); });
    addMe(q);
    var ty = document.createElement('div'); ty.className = 'msg ai'; ty.innerHTML = '<div class="t muted">Miro is reading your dashboards…</div>'; G.$('#mc-msgs').appendChild(ty);
    G.$('#mc-msgs').scrollTop = G.$('#mc-msgs').scrollHeight;
    setTimeout(function () { ty.remove(); addAi(safeAnswer(q), true); paintSide(); busy = false; }, 600);
  }
  K.render = render; K.ask = ask;
})(window.G5 = window.G5 || {});
