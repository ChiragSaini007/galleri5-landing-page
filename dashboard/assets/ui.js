/* UI kit for answer-first pages: hero insight, signals, moves, "see the numbers", status line, story cards, ranked bars.
   Plain HTML builders (they return strings) so existing page scripts can drop them in. */
(function (G) {
  var esc = G.esc, F = G.fmt, D = G.data;

  /* ---------- say it like a person ---------- */
  var S = G.say = {};
  /* 3,412,000 -> "3.4M"; Indian units are kept by G.fmt.n, so reuse it */
  S.n = function (v) { return F.n(v); };
  S.pct = function (v, d) { return F.pct(v, d == null ? 0 : d); };
  /* delta as words: "up 9%", "down 4%", "flat" */
  S.move = function (pct, flat) { var f = flat == null ? 1 : flat; if (pct == null || isNaN(pct)) return 'new'; if (Math.abs(pct) < f) return 'flat'; return (pct > 0 ? 'up ' : 'down ') + Math.abs(Math.round(pct)) + '%'; };
  S.tone = function (pct, invert) { if (pct == null || Math.abs(pct) < 1) return ''; var good = invert ? pct < 0 : pct > 0; return good ? 'good' : 'bad'; };
  S.span = function (txt, cls) { return '<span class="' + cls + '">' + txt + '</span>'; };
  S.list = function (a) { a = a.filter(Boolean); return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; };
  S.period = function () { var r = G.state.range; if (G.state.custom) return 'this period'; return r === 7 ? 'this week' : r === 30 ? 'this month' : 'this quarter'; };
  S.prevPeriod = function () { var r = G.state.range; if (G.state.custom) return 'the period before'; return r === 7 ? 'last week' : r === 30 ? 'last month' : 'last quarter'; };

  /* chart palette checked with the dataviz validator (colour-blind safe on cream and on dark); the 4th series is also dashed */
  G.palette = function () { return document.documentElement.dataset.theme === 'dark' ? ['#F5C400', '#6AA8FF', '#FF7A6B', '#4FBF7A'] : ['#B58500', '#2F6FD6', '#C2412D', '#2E8F58']; };

  /* brand colours follow the validated palette (light and dark); re-applied on every render so the theme toggle works */
  G.applyBrandColors = function () {
    var pal = G.palette(), map = { 'Lumera': pal[0], 'Nuvo Skin': pal[1], 'Auréa': pal[2], 'Petal & Co': pal[3] };
    var paint = function (b) { if (b && map[b.name]) b.color = map[b.name]; };
    (G.data.competitors || []).forEach(function (c) { (c.brands || []).forEach(paint); });
    (G.data.rivals || []).forEach(paint);
    ((G.llm && G.llm.brands) || []).forEach(paint);
  };
  var _mount = G.mount;
  G.mount = function (cfg) {
    var r = cfg.render; cfg.render = function (h) { G.applyBrandColors(); return r(h); };
    var out = _mount(cfg);
    if (cfg.scope) G.scopeBar(cfg.scope);
    return out;
  };

  /* In-report filter: a slim strip under the top bar that belongs to the page, not to the whole tool.
     conf: { platform: bool, range: bool, detail: { ... } } where detail overrides the controls when an item is open (#c= #d= #t=). */
  var isoOf = function (d) { var p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
  /* a custom window must sit inside the days we have data for */
  G.setCustom = function (fromIso, toIso) {
    var idx = function (iso) { for (var i = 0; i < D.days.length; i++) if (isoOf(D.days[i]) === iso) return i; return -1; };
    var a = idx(fromIso), b = idx(toIso); if (a < 0) a = 0; if (b < 0) b = D.days.length - 1; if (a > b) { var t = a; a = b; b = t; }
    G.set({ custom: true, range: b - a + 1, endOff: D.days.length - 1 - b });
  };
  G.scopeBar = function (conf) {
    var bar = document.createElement('div'); bar.className = 'scopebar'; bar.id = 'scopebar';
    var content = document.getElementById('content'); if (!content) return;
    content.parentNode.insertBefore(bar, content);
    var isDetail = function () { return /[#&](c|d|t)=/.test(location.hash); };
    function paint() {
      var c = isDetail() && conf.detail ? conf.detail : conf, st = G.state, h = '';
      if (c.platform) h += '<div class="seg" role="group" aria-label="Platform">' + [['ig', 'Instagram', 'var(--ig)'], ['yt', 'YouTube', 'var(--yt)']].map(function (p) { return '<button type="button" data-p="' + p[0] + '" class="' + (st.platform === p[0] ? 'on' : '') + '" aria-pressed="' + (st.platform === p[0]) + '"><span class="dot" style="background:' + p[2] + '"></span>' + p[1] + '</button>'; }).join('') + '</div>';
      if (c.range) {
        h += '<select class="chip-select" id="sc-range" aria-label="Date range">' + [[7, 'Last 7 days'], [30, 'Last 30 days'], [90, 'Last 90 days']].map(function (x) { return '<option value="' + x[0] + '"' + (!st.custom && st.range === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '<option value="custom"' + (st.custom ? ' selected' : '') + '>Custom range</option></select>';
        if (st.custom) { var w = G.win(); h += '<span class="sc-dates"><input type="date" id="sc-from" aria-label="From" value="' + isoOf(w.from) + '" min="' + isoOf(D.days[0]) + '" max="' + isoOf(D.days[D.days.length - 1]) + '"><span>to</span><input type="date" id="sc-to" aria-label="To" value="' + isoOf(w.to) + '" min="' + isoOf(D.days[0]) + '" max="' + isoOf(D.days[D.days.length - 1]) + '"></span><span class="sc-hint">Data is available for the last ' + D.days.length + ' days.</span>'; }
      }
      bar.innerHTML = h; bar.style.display = h ? '' : 'none';
      Array.prototype.forEach.call(bar.querySelectorAll('[data-p]'), function (b) { b.onclick = function () { G.set({ platform: b.dataset.p }); }; });
      var rs = bar.querySelector('#sc-range'); if (rs) rs.onchange = function (e) { if (e.target.value === 'custom') G.set({ custom: true }); else G.set({ custom: false, range: +e.target.value, endOff: 0 }); };
      var f1 = bar.querySelector('#sc-from'), t1 = bar.querySelector('#sc-to');
      if (f1 && t1) { var apply = function () { G.setCustom(f1.value, t1.value); }; f1.onchange = apply; t1.onchange = apply; }
    }
    G.on(paint); window.addEventListener('hashchange', paint); paint();
  };

  /* ---------- hero insight ---------- */
  /* o: { eyebrow, headline (html), because (html), actions: [{label, attrs, primary}] } */
  G.hero = function (o) {
    return '<section class="hero"><div class="eyebrow"><i></i>' + esc(o.eyebrow || 'What stands out') + '</div><h2>' + o.headline + '</h2>' +
      (o.because ? '<p class="because">' + o.because + '</p>' : '') +
      '<div class="hacts">' + (o.actions || []).map(function (a) { return '<button class="btn ' + (a.primary ? 'primary' : '') + '" ' + (a.attrs || '') + '>' + esc(a.label) + '</button>'; }).join('') + (o.numbers === false ? '' : '<button class="btn ghost" data-numbers type="button">All the numbers ' + G.ico('table') + '</button>') + '</div></section>';
  };

  /* chart stage: a calm container with a one-line caption */
  G.stage = function (o) { return '<div class="stage"><div class="cap"><b>' + o.title + '</b><span>' + (o.note || '') + '</span></div><div id="' + o.id + '"></div>' + (o.annot ? '<div class="annot"><i></i><span>' + o.annot + '</span></div>' : '') + '</div>'; };

  /* ---------- signals ---------- */
  /* o: { k, big, unit, story (html), spark: [..], color, goto, info } */
  G.signal = function (o) {
    return '<div class="signal' + (o.goto ? ' link' : '') + '"' + (o.goto ? ' data-goto="' + o.goto + '" tabindex="0" role="button"' : '') + '><div class="k">' + esc(o.k) + (o.info ? G.info(o.info) : '') + '</div>' +
      '<div class="big">' + o.big + (o.unit ? '<small>' + o.unit + '</small>' : '') + '</div><div class="story">' + o.story + '</div>' +
      (o.spark ? '<div class="sp">' + G.chart.spark(o.spark, o.color || 'var(--text)', 220, 34) + '</div>' : '') + '</div>';
  };
  G.signals = function (list) { return '<div class="signals">' + list.map(G.signal).join('') + '</div>'; };

  /* ---------- what to do ---------- */
  /* list: [{ t, w (html), btn: { label, attrs } }] */
  G.moves = function (list) {
    return '<div class="moves">' + list.map(function (m, i) {
      return '<div class="move"><div class="n">' + (i + 1) + '</div><div><div class="t">' + m.t + '</div><div class="w">' + m.w + '</div></div>' + (m.btn ? '<button class="btn" ' + (m.btn.attrs || '') + '>' + esc(m.btn.label) + '</button>' : '<span></span>') + '</div>';
    }).join('') + '</div>';
  };

  /* ---------- numbers on request ---------- */
  G.more = function (title, html, sub) { return '<details class="more"><summary><span><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></summary><div class="more-body">' + html + '</div></details>'; };

  /* ---------- list pages ---------- */

  /* ---------- Slow data: a first pull that takes a while, shown honestly ----------
     G.fetching(host, { title, kicker, platform, sources: [{ name, color }], onReady(partial) })
     Phase 1 collects normally, phase 2 says it is slower than usual and offers choices. */
  G.fetching = function (host, o) {
    var t0 = Date.now(), TOTAL = o.total || 24, SLOW = o.slowAfter || 7, tm = null, ended = false, notified = false;
    var src = (o.sources || []).slice(0, 5), P = o.platform === 'yt' ? 'YouTube' : 'Instagram';
    function prog(i, s) {
      var last = i === src.length - 1, st = i * 1.6;
      if (!last) return Math.max(0, Math.min(1, (s - st) / (6 + i * 1.5)));
      if (s < SLOW) return Math.min(.38, Math.max(0, (s - st) / (SLOW - st)) * .38);
      if (s < SLOW + 4) return .38;
      return Math.min(1, .38 + .62 * ((s - SLOW - 4) / (TOTAL - SLOW - 4)));
    }
    function mm(s) { return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); }
    function paint() {
      var s = (Date.now() - t0) / 1000, slow = s >= SLOW, rows = src.map(function (x, i) {
        var p = prog(i, s), pct = Math.round(p * 100), txt = p >= 1 ? 'Done' : (i === src.length - 1 && slow && p < .5) ? 'Waiting for ' + P + ' to allow more requests' : p > 0 ? 'Reading posts and comments' : 'Queued';
        return '<div class="fch-row"><div class="fch-n"><i style="background:' + (x.color || 'var(--muted)') + '"></i><b>' + G.esc(x.name) + '</b></div><div class="fch-t">' + txt + '</div><div class="fch-bar" role="progressbar" aria-label="' + G.esc(x.name) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div></div>';
      }).join('');
      host.innerHTML = '<div class="fch"><div class="fch-card"><div class="fch-k">' + G.esc(o.kicker || 'Getting your data') + '</div><h2>' + G.esc(o.title || 'Collecting data') + '</h2>' +
        '<p class="fch-s' + (slow ? ' slow' : '') + '" role="status" aria-live="polite">' + (slow ? '<b>This is taking longer than usual.</b> ' + P + ' limits how fast we can read public posts, so the first pull of a new dashboard can take a few minutes. Nothing is wrong with your setup.' : 'Collecting your rivals’ latest posts, comments and creators. This usually takes under a minute.') + '</p>' +
        '<div class="fch-rows">' + rows + '</div>' +
        '<div class="fch-foot"><span class="muted">Started ' + mm(Math.floor(s)) + ' ago</span>' + (slow ? '<div class="fch-act"><button class="btn primary" data-fch="partial">Show what we have so far</button><button class="btn" data-fch="notify" aria-pressed="' + notified + '">' + (notified ? '✓ We will notify you' : 'Notify me when it’s ready') + '</button></div>' : '') + '</div></div>' +
        '<div class="fch-skl" aria-hidden="true"><div class="skl" style="height:110px"></div><div class="skl" style="height:110px"></div><div class="skl" style="height:110px"></div><div class="skl wide" style="height:200px"></div></div></div>';
      if (s >= TOTAL) finish(false);
    }
    function finish(partial) { if (ended) return; ended = true; clearInterval(tm); host.removeEventListener('click', onClick); o.onReady && o.onReady(partial); }
    function onClick(e) {
      var b = e.target.closest && e.target.closest('[data-fch]'); if (!b) return;
      if (b.dataset.fch === 'partial') finish(true);
      else if (b.dataset.fch === 'notify') { notified = true; G.toast('Okay. We will notify you as soon as this dashboard is ready.'); paint(); }
    }
    host.addEventListener('click', onClick);
    paint(); tm = setInterval(function () { if (!document.body.contains(host)) { clearInterval(tm); return; } paint(); }, 500);
  };

  G.status = function (html) { return '<p class="status">' + html + '</p>'; };
  /* o: { title, flag: {text, cls}, say (html), meta: [text], bar: {pct, color}, attrs } */
  G.scard = function (o) {
    return '<article class="scard' + (o.attn ? ' attn' : '') + '" tabindex="0" role="link" ' + (o.attrs || '') + '><div class="top"><h3>' + o.title + '</h3>' + (o.flag ? '<span class="flag ' + (o.flag.cls || '') + '">' + esc(o.flag.text) + '</span>' : '') + '</div>' +
      (o.say ? '<div class="say">' + o.say + '</div>' : '') + (o.spark ? '<div class="sp">' + G.chart.spark(o.spark, o.sparkColor || 'var(--text)', 260, 30) + '</div>' : '') +
      (o.bar ? '<div class="bar"><i style="width:' + Math.max(2, Math.min(100, o.bar.pct)) + '%;background:' + (o.bar.color || 'var(--text)') + '"></i></div>' : '') +
      (o.meta && o.meta.length ? '<div class="meta">' + o.meta.map(function (m) { return '<span>' + m + '</span>'; }).join('') + '</div>' : '') + '</article>';
  };
  G.scards = function (list) { return '<div class="scards">' + list.map(G.scard).join('') + '</div>'; };

  /* ranked bars: items [{ name, value, label, you, color }] sorted by caller */
  G.rank = function (items) {
    var mx = Math.max.apply(null, items.map(function (i) { return i.value; })) || 1;
    return '<div class="rank">' + items.map(function (it, i) {
      return '<div class="r' + (it.you ? ' you' : '') + '"><span class="n">' + (i + 1) + '</span><span class="nm" title="' + esc(it.name) + '">' + esc(it.name) + (it.you ? ' <span class="flag">you</span>' : '') + '</span><div class="tr"><i style="width:' + Math.max(2, it.value / mx * 100) + '%' + (it.color ? ';background:' + it.color : '') + '"></i></div><span class="v">' + it.label + '</span></div>';
    }).join('') + '</div>';
  };


  /* Put a hero on top of an existing detail view without rebuilding it:
     the current nodes (charts, tables, handlers) move inside a closed "See the numbers" panel. */
  G.heroize = function (root, o, label) {
    var keep = null;
    if (o.keepChart) { var ch = root.querySelector('.card .chart'); keep = ch && ch.closest('.card'); if (keep) keep.parentNode.removeChild(keep); }
    var kids = Array.prototype.slice.call(root.children);
    var det = document.createElement('details'); det.className = 'more'; det.innerHTML = '<summary><span><b>' + esc(label || 'See the numbers') + '</b><small>Every metric, chart and table for this view</small></span></summary><div class="more-body"></div>';
    var body = det.querySelector('.more-body'); kids.forEach(function (k) { body.appendChild(k); });
    root.insertAdjacentHTML('afterbegin', G.hero(o) + (o.extra || ''));
    if (keep) { keep.style.marginBottom = '8px'; root.insertBefore(keep, null); }
    root.appendChild(det);
    Array.prototype.forEach.call(root.querySelectorAll('[data-tab]'), function (b) { b.onclick = function () { var t = document.querySelector('.tabs [data-d="' + b.dataset.tab + '"]'); if (t) t.click(); }; });
  };


  /* a one-sentence lede above a tab, and the first row of KPI tiles folded away */
  G.lede = function (root, html, because) { root.insertAdjacentHTML('afterbegin', '<div class="lede"><p>' + html + '</p>' + (because ? '<span>' + because + '</span>' : '') + '</div>'); };
  G.foldKpis = function (root, label) {
    var k = null; Array.prototype.forEach.call(root.children, function (c) { if (!k && c.classList && c.classList.contains('kpis')) k = c; });
    if (!k) return;
    var det = document.createElement('details'); det.className = 'more tight'; det.innerHTML = '<summary>' + esc(label || 'Key numbers') + '</summary><div class="more-body"></div>';
    k.parentNode.insertBefore(det, k); det.querySelector('.more-body').appendChild(k);
  };

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-numbers]'); if (!b) return;
    var d = document.querySelector('details.more:not(.tight)'); if (!d) return;
    d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' });
    var sm = d.querySelector('summary'); if (sm) sm.focus({ preventScroll: true });
  });

  /* keyboard: Enter or Space on a story card / signal opens it */
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.matches && e.target.matches('.scard,.signal.link')) { e.preventDefault(); e.target.click(); }
  });
})(window.G5 = window.G5 || {});
