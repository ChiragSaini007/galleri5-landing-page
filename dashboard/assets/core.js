/* Core: formatting, state, aggregation, UI primitives, app shell */
(function (G) {
  var esc = G.esc, D = G.data;

  /* ---------- store (safe localStorage) ---------- */
  G.store = {
    get: function (k, d) { try { var v = localStorage.getItem('g5.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('g5.' + k, JSON.stringify(v)); } catch (e) { } }
  };

  /* ---------- formatting ---------- */
  var F = G.fmt = {
    n: function (v) { v = +v || 0; var a = Math.abs(v); if (a >= 1e7) return (v / 1e7).toFixed(a >= 1e8 ? 0 : 1).replace(/\.0$/, '') + 'Cr'; if (a >= 1e6) return (v / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M'; if (a >= 1e3) return (v / 1e3).toFixed(a >= 1e5 ? 0 : 1).replace(/\.0$/, '') + 'K'; return Math.round(v).toString(); },
    full: function (v) { return Math.round(v).toLocaleString('en-IN'); },
    pct: function (v, d) { return (+v).toFixed(d == null ? 1 : d) + '%'; },
    inr: function (v) { v = +v; if (v >= 1e7) return '₹' + (v / 1e7).toFixed(2) + ' Cr'; if (v >= 1e5) return '₹' + (v / 1e5).toFixed(1) + ' L'; if (v >= 1e3) return '₹' + (v / 1e3).toFixed(0) + 'K'; return '₹' + v.toFixed(v < 10 ? 2 : 0); },
    d: function (dt) { dt = new Date(dt); return dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); },
    dy: function (dt) { dt = new Date(dt); return dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: '2-digit' }); },
    ago: function (dt) { var m = Math.round((Date.now() - new Date(dt)) / 60000); if (m < 1) return 'just now'; if (m < 60) return m + 'm ago'; if (m < 1440) return Math.round(m / 60) + 'h ago'; return Math.round(m / 1440) + 'd ago'; },
    delta: function (d) { if (!isFinite(d)) return '—'; return (d >= 0 ? '▲ ' : '▼ ') + Math.abs(d).toFixed(1) + '%'; },
    initials: function (s) { return s.split(/\s+/).map(function (x) { return x[0]; }).slice(0, 2).join('').toUpperCase(); }
  };

  /* ---------- icons ---------- */
  var P = {
    home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
    users: 'M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8M22 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8',
    search: 'M11 19a8 8 0 100-16 8 8 0 000 16M21 21l-4.3-4.3',
    chart: 'M3 3v18h18M7 15l4-4 3 3 5-6',
    target: 'M12 22a10 10 0 100-20 10 10 0 000 20M12 18a6 6 0 100-12 6 6 0 000 12M12 14a2 2 0 100-4 2 2 0 000 4',
    ear: 'M6 8.5a6.5 6.5 0 1113 0c0 6-6 6-6 10a3 3 0 01-6 0M9.5 8.5a3 3 0 016 0',
    bell: 'M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0',
    file: 'M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9zM14 3v6h6M8 13h8M8 17h5',
    spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
    download: 'M12 3v12m0 0l-4-4m4 4l4-4M4 21h16',
    plus: 'M12 5v14M5 12h14',
    x: 'M6 6l12 12M18 6L6 18',
    send: 'M22 2L11 13M22 2l-7 20-4-9-9-4z',
    check: 'M5 13l4 4L19 7',
    trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0zM17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3',
    swap: 'M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7',
    mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
    chat: 'M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12',
    settings: 'M12 15a3 3 0 100-6 3 3 0 000 6M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z',
    eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12M12 15a3 3 0 100-6 3 3 0 000 6',
    list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
    link: 'M10 13a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1M14 11a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1',
    table: 'M3 5h18v14H3zM3 10h18M3 15h18M9 5v14M15 5v14',
    clock: 'M12 22a10 10 0 100-20 10 10 0 000 20M12 6v6l4 2',
    bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
    menu: 'M4 6h16M4 12h16M4 18h16',
    sun: 'M12 17a5 5 0 100-10 5 5 0 000 10M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
    flag: 'M4 22V4M4 4h13l-2 4 2 4H4',
    shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10',
    whatsapp: 'M3 21l1.6-5A9 9 0 1112 21a9 9 0 01-4.4-1.2L3 21M9 9c0 3 3 6 6 6l1-2-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z'
  };
  G.ico = function (n, cls) { return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + (P[n] || P.spark) + '"/></svg>'; };
  var COLORS = { ig: 'var(--ig)', yt: 'var(--yt)', all: 'var(--all)' };
  G.color = function (p) { return COLORS[p] || COLORS.all; };
  G.platName = function (p) { return p === 'ig' ? 'Instagram' : p === 'yt' ? 'YouTube' : 'IG + YT'; };
  G.platPill = function (p) { return p === 'all' ? '<span class="pill accent">IG &amp; YT · separate</span>' : '<span class="pill ' + p + '">' + (p === 'ig' ? 'Instagram' : 'YouTube') + '</span>'; };

  /* ---------- state ---------- */
  var st = G.store.get('state', { platform: 'ig', range: 30 });
  if (st.platform !== 'ig' && st.platform !== 'yt') st.platform = 'ig';
  G.state = st;
  var listeners = [];
  G.on = function (fn) { listeners.push(fn); };
  G.set = function (patch) { Object.assign(st, patch); G.store.set('state', st); listeners.forEach(function (f) { f(); }); };
  G.plats = function () { return [st.platform]; };

  /* the date window: `range` days ending `endOff` days before the last day of data (0 for the 7/30/90 presets) */
  G.win = function () { var n = D.days.length, e = n - (st.endOff || 0), s0 = Math.max(0, e - st.range); return { s: s0, e: e, from: D.days[s0], to: D.days[e - 1] }; };
  G.inWin = function (date) { var w = G.win(); return +date >= +w.from && +date < +w.to + 864e5; };
  G.rangeText = function (the) { if (!st.custom) return (the ? 'the ' : '') + 'last ' + st.range + ' days'; var w = G.win(); return (the ? 'the period ' : '') + F.d(w.from) + ' – ' + F.d(w.to); };
  G.rangeTextCap = function () { var t = G.rangeText(); return t.charAt(0).toUpperCase() + t.slice(1); };
  /* labels for current range */
  G.rangeLabels = function () { var w = G.win(); return D.days.slice(w.s, w.e).map(F.d); };
  G.rangeLabelsFull = function () { var w = G.win(); return D.days.slice(w.s, w.e).map(function (d) { return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }); };

  var sum = function (a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; };
  G.sum = sum;
  G.avg = function (a) { return a.length ? sum(a) / a.length : 0; };

  /* daily series for a platform-keyed dataset ({ig:{views:[],..}, yt:{...}}), current platform, offset days from end */
  G.ser = function (daily, metric, plats, off, len) {
    plats = plats || G.plats(); len = len || st.range; off = (off || 0) + (st.endOff || 0);
    var out = new Array(len).fill(0), cnt = 0;
    plats.forEach(function (p) { var s = daily[p]; if (!s || !s[metric]) return; cnt++; var a = s[metric], end = a.length - off, start = end - len; for (var i = 0; i < len; i++) out[i] += a[start + i] || 0; });
    return { data: out, n: cnt };
  };
  /* derived metric agg: returns {value, prev, delta, series} */
  G.agg = function (daily, metric, plats) {
    plats = plats || G.plats();
    var cur, prv;
    function get(off) {
      if (metric === 'er') { var e = G.ser(daily, 'engagements', plats, off), v = G.ser(daily, 'views', plats, off); return e.data.map(function (x, i) { return v.data[i] ? x / v.data[i] * 100 : 0; }); }
      if (metric === 'sent') { var p = G.ser(daily, 'pos', plats, off), n = G.ser(daily, 'neg', plats, off), c = p.n || 1; return p.data.map(function (x, i) { return (x - n.data[i]) / c; }); }
      return G.ser(daily, metric, plats, off).data;
    }
    cur = get(0); prv = get(st.range);
    var isRate = metric === 'er' || metric === 'sent';
    var value = isRate ? G.avg(cur) : sum(cur), pv = isRate ? G.avg(prv) : sum(prv);
    if (metric === 'er') { var ev = G.ser(daily, 'engagements', plats, 0).data, vv = G.ser(daily, 'views', plats, 0).data; value = sum(ev) / (sum(vv) || 1) * 100; var ep = G.ser(daily, 'engagements', plats, st.range).data, vp = G.ser(daily, 'views', plats, st.range).data; pv = sum(ep) / (sum(vp) || 1) * 100; }
    return { value: value, prev: pv, delta: pv ? (value - pv) / Math.abs(pv) * 100 : 0, diff: value - pv, series: cur, prevSeries: prv };
  };
  G.brandAgg = function (metric, plats) { return G.agg(D.brand.daily, metric, plats); };

  /* share of voice for a competitor dataset (current platform & range) */
  G.compSov = function (cd) {
    var plats = G.plats().filter(function (p) { return cd.platforms.indexOf(p) > -1; });
    if (!plats.length) plats = cd.platforms;
    var vals = cd.brands.map(function (b) { return sum(G.ser(b.daily, 'views', plats).data); });
    var tot = sum(vals) || 1;
    return cd.brands.map(function (b, i) { return { brand: b, views: vals[i], sov: vals[i] / tot * 100, plats: plats }; });
  };

  /* ---------- UI primitives ---------- */
  G.toast = function (msg) {
    var w = document.querySelector('.toast-wrap'); if (!w) { w = document.createElement('div'); w.className = 'toast-wrap'; document.body.appendChild(w); }
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; w.appendChild(t); setTimeout(function () { t.remove(); }, 2800);
  };
  G.modal = function (o) {
    var ov = document.createElement('div'); ov.className = 'overlay';
    ov.innerHTML = '<div class="modal ' + (o.size || '') + '" role="dialog" aria-modal="true"><div class="modal-h"><h3>' + (o.title || '') + '</h3><button class="iconbtn" data-x aria-label="Close">' + G.ico('x') + '</button></div><div class="modal-b">' + (o.body || '') + '</div>' + (o.footer === false ? '' : '<div class="modal-f"></div>') + '</div>';
    document.body.appendChild(ov);
    var close = function () { ov.remove(); document.removeEventListener('keydown', onKey); if (o.onClose) o.onClose(); };
    var onKey = function (e) { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
    ov.querySelector('[data-x]').onclick = close;
    var f = ov.querySelector('.modal-f');
    if (f && o.buttons) o.buttons.forEach(function (b) { var bt = document.createElement('button'); bt.className = 'btn ' + (b.cls || ''); bt.innerHTML = b.label; bt.onclick = function () { var r = b.fn ? b.fn(ov, close) : null; if (r !== false && b.close !== false) close(); }; f.appendChild(bt); });
    return { el: ov, close: close, body: ov.querySelector('.modal-b'), footer: f };
  };
  G.drawer = function (o) {
    var ov = document.createElement('div'); ov.className = 'drawer-ov';
    var d = document.createElement('aside'); d.className = 'drawer'; d.setAttribute('role', 'dialog');
    d.innerHTML = '<div class="drawer-h"><div style="min-width:0">' + (o.head || '') + '</div><button class="iconbtn" data-x aria-label="Close">' + G.ico('x') + '</button></div><div class="drawer-b">' + (o.body || '') + '</div>';
    document.body.appendChild(ov); document.body.appendChild(d);
    var close = function () { ov.remove(); d.remove(); document.removeEventListener('keydown', onKey); };
    var onKey = function (e) { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    ov.onclick = close; d.querySelector('[data-x]').onclick = close;
    return { el: d, close: close, body: d.querySelector('.drawer-b') };
  };
  G.confirm = function (msg, fn, label) { G.modal({ title: 'Are you sure?', size: 'sm', body: '<p>' + msg + '</p>', buttons: [{ label: 'Cancel' }, { label: label || 'Confirm', cls: 'danger', fn: fn }] }); };
  /* ---------- coming soon ---------- */
  var SOON = {
    alerts: { title: 'Alerts', ico: 'bell', headline: 'Get the signal the moment something changes', text: 'Brand-health, trend, competitor, campaign and creator alerts delivered to email or WhatsApp, with a clear “what to do next”.', features: ['Brand health: sentiment drops, crisis keywords, share-of-voice loss', 'Trend monitoring: new and accelerating trends, rising hashtags and audio', 'Competitor tracking: rival launches, viral posts, creator signings', 'Campaign and creator alerts: pacing, deadlines, disclosures, cost per view'] },
    reports: { title: 'Reports', ico: 'file', headline: 'Forward-ready reports, without the screenshots', text: 'One-click executive one-pagers, campaign wrap-ups, competitor teardowns and trend briefs — exported as PDF, CSV or PowerPoint, or scheduled to your inbox.', features: ['Executive one-pager and weekly brand pulse', 'Campaign wrap-up and competitor teardown', 'Trend opportunity brief and creator shortlist', 'Schedule to email, WhatsApp or Slack'] },
    llm: { title: 'LLM Insights', ico: 'spark', headline: 'See how AI assistants describe your brand', text: 'Track what ChatGPT, Gemini, Claude, Perplexity and Google AI Overviews, and other assistants say about your brand and category — and how that compares with your competitors.', features: ['How AI assistants describe your brand and products', 'Share of AI answers vs competitors for category prompts', 'Sources and creators cited in AI answers', 'Sentiment and accuracy of AI-generated descriptions'] }
  };
  G.soon = function (key) {
    var s = SOON[key] || SOON.alerts;
    var m = G.modal({ title: s.title + ' — coming soon', size: 'sm', body: '<p style="margin-bottom:12px">' + s.text + '</p><span class="pill accent">Coming soon</span>', buttons: [{ label: 'Close' }, { label: 'Notify me', cls: 'primary', fn: function () { var n = G.store.get('notify', {}); n[key] = true; G.store.set('notify', n); G.toast('We’ll let you know when ' + s.title + ' is live'); } }] });
    return m;
  };
  G.soonPage = function (host, key, o) {
    var s = SOON[key], n = G.store.get('notify', {});
    o = o || {};
    host.innerHTML = G.head({ crumbs: o.crumbs || 'Coming soon', title: s.title, sub: 'This part of Galleri5 is on its way.' }) +
      '<div class="card" style="padding:32px;max-width:900px"><div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap"><div class="soon-ic">' + G.ico(s.ico) + '</div><div style="flex:1;min-width:260px"><span class="pill accent">Coming soon</span><h2 class="serif" style="font-size:28px;font-weight:400;margin:10px 0 6px">' + s.headline + '</h2><p class="muted">' + s.text + '</p></div></div>' +
      '<div class="lbl" style="margin:24px 0 10px">What to expect</div><div class="grid g2">' + s.features.map(function (f) { return '<div class="li" style="border:0;padding:6px 0"><div class="ic pos">' + G.ico('check') + '</div><div class="b"><div class="t" style="font-weight:500">' + f + '</div></div></div>'; }).join('') + '</div>' +
      '<div class="actions" style="margin-top:24px"><button class="btn primary" id="notify"' + (n[key] ? ' disabled' : '') + '>' + (n[key] ? '✓ You’ll be notified' : 'Notify me when it’s live') + '</button><a class="btn" href="index.html">Back to Brand Dashboard</a></div></div>';
    G.$('#notify', host).onclick = function () { var x = G.store.get('notify', {}); x[key] = true; G.store.set('notify', x); this.textContent = '✓ You’ll be notified'; this.disabled = true; G.toast('We’ll let you know when ' + s.title + ' is live'); };
  };

  G.$ = function (s, r) { return (r || document).querySelector(s); };
  G.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  G.qs = function () { var h = location.hash.replace(/^#/, ''), o = {}; h.split('&').forEach(function (p) { var kv = p.split('='); if (kv[0]) o[kv[0]] = decodeURIComponent(kv[1] || ''); }); return o; };

  /* generic sortable table */
  G.table = function (host, cols, rows, o) {
    o = o || {}; host = typeof host === 'string' ? G.$(host) : host;
    if (!host) return;
    var sortKey = o.sort, dir = o.dir || -1;
    function draw() {
      var data = rows.slice();
      if (sortKey) { var col = cols.filter(function (c) { return c.key === sortKey; })[0]; var val = col && col.val || function (r) { return r[sortKey]; }; data.sort(function (a, b) { var x = val(a), y = val(b); return (typeof x === 'string' ? x.localeCompare(y) : x - y) * dir; }); }
      var lim = o.limit ? data.slice(0, o.limit) : data;
      host.innerHTML = '<div class="tbl-wrap"><table><thead><tr>' + cols.map(function (c) { return '<th class="' + (c.r ? 'r ' : '') + (c.sort === false ? '' : 'sortable') + '" data-k="' + c.key + '">' + c.label + (sortKey === c.key ? (dir < 0 ? ' ↓' : ' ↑') : '') + '</th>'; }).join('') + '</tr></thead><tbody>' +
        (lim.length ? lim.map(function (r, i) { return '<tr class="' + (o.onRow ? 'click' : '') + '" data-i="' + rows.indexOf(r) + '">' + cols.map(function (c) { return '<td class="' + (c.r ? 'r ' : '') + (c.wrap ? 'wrap' : '') + '">' + (c.render ? c.render(r) : esc(r[c.key])) + '</td>'; }).join('') + '</tr>'; }).join('') : '<tr><td colspan="' + cols.length + '"><div class="empty"><b>Nothing here yet</b>' + (o.empty || 'No data for this selection.') + '</div></td></tr>') +
        '</tbody></table></div>' + (o.foot ? '<div class="tbl-foot"><span>' + (o.foot === true ? 'Showing ' + lim.length + ' of ' + rows.length : o.foot) + '</span><span class="muted">Click a column to sort</span></div>' : '');
      G.$$('th.sortable', host).forEach(function (th) { th.onclick = function () { var k = th.dataset.k; if (sortKey === k) dir = -dir; else { sortKey = k; dir = -1; } draw(); }; });
      if (o.onRow) G.$$('tbody tr.click', host).forEach(function (tr) { tr.onclick = function () { o.onRow(rows[+tr.dataset.i]); }; });
    }
    draw();
    host._rows = rows; host._cols = cols;
  };

  G.csv = function (name, cols, rows) {
    var q = function (v) { v = v == null ? '' : String(v).replace(/<[^>]+>/g, ''); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var out = cols.map(function (c) { return q(c.label); }).join(',') + '\n' + rows.map(function (r) { return cols.map(function (c) { return q(c.csv ? c.csv(r) : (c.val ? c.val(r) : r[c.key])); }).join(','); }).join('\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([out], { type: 'text/csv' })); a.download = name + '.csv'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 500);
  };

  G.kpi = function (o) {
    var d = o.delta, dc = d == null ? '' : (o.invert ? (d <= 0 ? 'pos' : 'neg') : (d >= 0 ? 'pos' : 'neg'));
    return '<div class="kpi' + (o.tag ? ' goal' : '') + '"><div class="l"><span>' + o.label + '</span>' + (o.tag ? '<span class="gtag">' + o.tag + '</span>' : '') + (o.alert ? '<button class="bell" title="Set alert" data-alert="' + o.alert + '">' + G.ico('bell') + '</button>' : '') + '</div><div class="v">' + o.value + '</div>' +
      '<div class="d ' + dc + '">' + (d == null ? '<span class="muted">' + (o.note || '') + '</span>' : F.delta(d) + ' <span class="muted" style="font-weight:500">vs prev ' + G.state.range + 'd</span>') + '</div>' +
      (o.bench ? '<div class="bm" title="Category median: the typical value for brands in your category on this platform (a Galleri5 estimate).">' + o.bench + '</div>' : '') +
      (o.spark ? '<div class="sp">' + G.chart.spark(o.spark, G.color(G.state.platform)) + '</div>' : '') + '</div>';
  };

  /* ---------- category medians (estimates) + “vs median” helper ---------- */
  G.bench = { ig: { er: 3.4, sent: 52, perWeek: 4.2, growth: .9, views: 38000 }, yt: { er: 2.8, sent: 47, perWeek: 1.6, growth: .6, views: 24000 } };
  G.vsMedian = function (v, med, fmt, invert) {
    var up = v >= med, good = invert ? !up : up;
    return '<span class="' + (good ? 'pos' : 'neg') + '">' + (up ? '▲' : '▼') + '</span> vs category median ' + fmt(med);
  };

  /* ---------- creator shortlist handoff (shares the Creator Discovery “lists” store) ---------- */
  G.shortlist = function (ids, name) {
    var ls = G.store.get('lists', {}) || {}, l = ls[name] = ls[name] || { ids: [], t: Date.now() }, added = 0;
    ids.forEach(function (i) { if (l.ids.indexOf(i) < 0) { l.ids.push(i); added++; } });
    G.store.set('lists', ls);
    G.toast(added ? 'Added ' + added + ' creator' + (added > 1 ? 's' : '') + ' to “' + name + '” — find it under Creator Discovery › Creator lists' : 'Those creators are already on “' + name + '”');
    return l;
  };

  /* ---------- “What to do this week”: top 3 moves, each with its evidence and a next step ---------- */
  G.actionStrip = function (root, items) {
    items = (items || []).filter(Boolean).slice(0, 3); if (!root || !items.length) return;
    var prev = root.querySelector('.acts'); if (prev) prev.parentNode.removeChild(prev);
    var html = '<div class="acts"><div class="acts-h"><h3>What to do this week</h3><span class="muted">Your top ' + items.length + ' moves, with the evidence behind each</span></div><div class="acts-g">' +
      items.map(function (it, i) {
        var b = it.btn ? (it.btn.href ? '<a class="btn sm primary" href="' + it.btn.href + '">' + it.btn.label + '</a>' : '<button class="btn sm primary" data-act="' + i + '">' + it.btn.label + '</button>') : '';
        return '<div class="act"><div class="n">' + (i + 1) + '</div><div class="b"><div class="t">' + it.t + '</div><div class="w">' + it.why + '</div>' + (b ? '<div class="a">' + b + '</div>' : '') + '</div></div>';
      }).join('') + '</div></div>';
    var ai = root.querySelector('.ai'); if (ai) ai.insertAdjacentHTML('afterend', html); else root.insertAdjacentHTML('afterbegin', html);
    G.$$('.acts [data-act]', root).forEach(function (b) { b.onclick = function () { items[+b.dataset.act].btn.fn(); }; });
  };
  /* URL that pre-fills the Campaign Insights wizard */
  /* one-click “quick start” card: smart defaults so a first dashboard shows value before any configuration */
  G.quickStart = function (before, o) {
    if (!before) return;
    before.insertAdjacentHTML('beforebegin', '<div class="quick"><div><div class="qt">' + o.t + '</div><div class="qs">' + o.s + '</div></div><button class="btn primary" id="qk">' + o.label + '</button></div>');
    G.$('#qk').onclick = o.fn;
  };
  G.campaignUrl = function (name, tags) { return 'campaigns.html#new=1&name=' + encodeURIComponent(name) + '&tags=' + encodeURIComponent((tags || []).join(',')); };
  G.avatar = function (c, cls) { return '<div class="av ' + (cls || '') + '" style="background:' + c.tone + '">' + F.initials(c.name) + '</div>'; };

  /* wire any [data-alert] / [data-export] / [data-merlin] in a root */
  G.wire = function (root) {
    G.$$('[data-alert]:not(.bell), [data-export]:not(.tpl)', root).forEach(function (b) { if (b.tagName === 'BUTTON' && !b.querySelector('.soon')) b.insertAdjacentHTML('beforeend', '<span class="soon">Soon</span>'); });
    G.$$('[data-alert]', root).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); G.alerts.builder({ preset: b.dataset.alert, scope: b.dataset.scope }); }; });
    G.$$('[data-export]', root).forEach(function (b) { b.onclick = function () { G.exporter.open({ template: b.dataset.export }); }; });
    G.$$('[data-merlin]', root).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); G.merlin.ask(b.dataset.merlin); }; });
  };

  /* ---------- shell ---------- */
  var NAV = [
    { sec: 'Ask' },
    { id: 'miro', href: 'miro.html', label: 'Miro Chat', ico: 'chat' },
    { sec: 'Overview' },
    { id: 'brand', href: 'index.html', label: 'Brand Dashboard', ico: 'home' },
    { sec: 'Listen & track' },
    { id: 'campaigns', href: 'campaigns.html', label: 'Campaign Insights', ico: 'target' },
    { id: 'competitors', href: 'competitors.html', label: 'Competitor Insights', ico: 'chart' },
    { id: 'topics', href: 'topics.html', label: 'Topic Insights', ico: 'ear' },
    { id: 'trends', href: 'trends.html', label: 'Trend Insights', ico: 'bolt' },
    { id: 'llm', href: 'llm.html', label: 'LLM Insights', ico: 'spark', soon: true },
    { sec: 'Find creators' },
    { id: 'creators', href: 'creators.html', label: 'Creator Discovery', ico: 'search' },
    { sec: 'Act' },
    { id: 'alerts', href: 'alerts.html', label: 'Alerts', ico: 'bell', soon: true },
    { id: 'reports', href: 'reports.html', label: 'Reports', ico: 'file', soon: true }
  ];

  G.mount = function (cfg) {
    var unread = 0;
    var theme = G.store.get('theme', 'light'); document.documentElement.dataset.theme = theme;
    var app = document.getElementById('app');
    app.className = 'app';
    app.innerHTML =
      '<nav class="rail" id="rail"><a class="logo" href="../index.html"><img src="../logos/galleri5-logo.png" alt="Galleri5" onerror="this.outerHTML=\'<span>Galleri5</span>\'"></a>' +
      NAV.map(function (n) { return n.sec ? '<h6>' + n.sec + '</h6>' : '<a class="nav ' + (n.id === cfg.page ? 'on' : '') + '" href="' + n.href + '">' + G.ico(n.ico) + n.label + (n.soon ? '<span class="soon">Soon</span>' : '') + '</a>'; }).join('') +
      '<div class="foot">Demo workspace · seeded data<br><a href="../index.html" style="text-decoration:underline">← Back to site</a></div></nav>' +
      '<div class="main"><header class="topbar">' +
      '<button class="iconbtn menu-toggle" id="menu" aria-label="Menu">' + G.ico('menu') + '</button>' +
      '<div class="seg" id="plat" role="tablist">' + [['ig', 'Instagram', 'var(--ig)'], ['yt', 'YouTube', 'var(--yt)']].map(function (p) { return '<button data-p="' + p[0] + '"><span class="dot" style="background:' + p[2] + '"></span>' + p[1] + '</button>'; }).join('') + '</div>' +
      '<select class="chip-select" id="range" aria-label="Date range"><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select>' +
      '<select class="chip-select" aria-label="Brand"><option>Lumera · Skincare</option></select>' +
      '<span class="grow"></span>' +
      '<button class="btn sm" id="tb-export">' + G.ico('download') + 'Export report</button>' +
      '<button class="iconbtn" id="tb-alerts" title="Alerts (coming soon)">' + G.ico('bell') + '</button>' +
      '<button class="iconbtn" id="theme" title="Toggle theme">' + G.ico('sun') + '</button>' +
      '</header><main class="content" id="content"></main></div>';
    var syncSeg = function () { G.$$('#plat button').forEach(function (b) { b.classList.toggle('on', b.dataset.p === st.platform); }); G.$('#range').value = String(st.range); };
    syncSeg();
    if (cfg.hideRange) G.$('#range').style.display = 'none';
    if (cfg.hidePlatform) G.$('#plat').style.display = 'none';
    if (cfg.minimalBar) { ['#plat', '#range', '#tb-export', 'select[aria-label="Brand"]'].forEach(function (s) { var el = G.$(s); if (el) el.style.display = 'none'; }); }
    G.on(syncSeg);
    G.$$('#plat button').forEach(function (b) { b.onclick = function () { G.set({ platform: b.dataset.p }); }; });
    G.$('#range').onchange = function (e) { G.set({ range: +e.target.value }); };
    G.$('#menu').onclick = function () { G.$('#rail').classList.toggle('open'); };
    G.$('#tb-export').onclick = function () { G.exporter.open({ template: cfg.exportTemplate }); };
    G.$('#tb-alerts').onclick = function () { location.href = 'alerts.html'; };
    G.$('#theme').onclick = function () { var t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'; document.documentElement.dataset.theme = t; G.store.set('theme', t); G.set({}); };
    var content = G.$('#content');
    var run = function () { var y = window.scrollY; cfg.render(content); G.wire(content); window.scrollTo(0, y); };
    G.on(run);
    window.addEventListener('hashchange', function () { cfg.render(content); G.wire(content); window.scrollTo(0, 0); });
    window.G5ctx = { page: cfg.page, title: cfg.title };
    cfg.render(content); G.wire(content);
    G.merlin.init(cfg);
  };

  G.head = function (o) {
    return '<div class="page-head"><div>' + (o.crumbs ? '<div class="crumbs">' + o.crumbs + '</div>' : '') + '<h1>' + o.title + '</h1>' + (o.sub ? '<p>' + o.sub + '</p>' : '') + '</div><div class="actions">' + (o.actions || '') + '</div></div>';
  };
})(window.G5 = window.G5 || {});
