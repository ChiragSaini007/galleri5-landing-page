/* LLM Insights page: how AI assistants describe and rank the brand */
(function (G) {
  var D = G.data, F = G.fmt, esc = G.esc, L = G.llm;
  var P = G.llmPage = {};
  var eng = G.store.get('llm_eng', 'all'), stage = 'all';
  var pts = function (v) { return (v >= 0 ? '+' : '') + v.toFixed(1) + ' pts'; };
  var dcls = function (v) { return v >= 0 ? 'pos' : 'neg'; };
  var engName = function () { return eng === 'all' ? 'all assistants' : L.engById[eng].name; };

  function kpiHtml(k) {
    var accCls = k.accuracy >= 90 ? 'pos' : k.accuracy >= 75 ? 'warn' : 'neg';
    return G.kpi({ label: 'Share of AI answers', value: k.share.toFixed(1) + '%', delta: null, note: '<span class="' + dcls(k.shareDelta) + '" style="font-weight:600">' + pts(k.shareDelta) + '</span> vs prev ' + G.state.range + 'd', alert: 'ai_share' }) +
      G.kpi({ label: 'Mention rate', value: Math.round(k.mention) + '%', note: k.mentions + ' of ' + k.total + ' tracked answers name you' }) +
      G.kpi({ label: 'Avg. position', value: k.pos ? '#' + k.pos.toFixed(1) : '—', note: 'where you appear in the answer' }) +
      G.kpi({ label: 'Net sentiment', value: (k.net >= 0 ? '+' : '') + Math.round(k.net), note: 'positive minus negative answers' }) +
      G.kpi({ label: 'Accuracy', value: '<span class="' + accCls + '">' + Math.round(k.accuracy) + '%</span>', note: k.flagged + ' inaccurate claim' + (k.flagged === 1 ? '' : 's') + ' found', alert: 'ai_claim' });
  }

  function posCell(r) {
    if (!r.pos) return '<span class="pill">Not named</span>';
    var cls = r.claim ? 'neg' : r.pos === 1 ? 'pos' : '';
    return '<span class="pill ' + cls + '">#' + r.pos + (r.claim ? ' · wrong claim' : '') + '</span>';
  }

  function detail(p) {
    var rows = L.engines.map(function (e) {
      var r = L.results[p.id][e.id];
      return '<div class="li"><div class="ic" style="color:' + e.color + '">' + G.ico('spark') + '</div><div class="b"><div class="t">' + esc(e.name) + ' ' + posCell(r) + '</div>' +
        '<div class="s" style="margin:6px 0">' + (r.snippet ? esc(r.snippet) : 'Does not mention Lumera in this answer.') + '</div>' +
        '<div class="tags">' + r.ranked.map(function (b, i) { return '<span class="pill ' + (b === 'Lumera' ? 'accent' : '') + '">' + (i + 1) + '. ' + esc(b) + '</span>'; }).join('') + '</div>' +
        (r.claim ? '<div style="margin-top:8px;font-size:12.5px;padding:8px 10px;border-radius:8px;background:var(--surface-2)"><b class="neg">Inaccurate:</b> ' + esc(r.claim.claim) + '<br><b>Fact:</b> ' + esc(r.claim.fact) + '</div>' : '') +
        '<div class="muted" style="font-size:12px;margin-top:6px">Cites: ' + r.sources.map(function (s) { return esc(s.name); }).join(' · ') + '</div></div></div>';
    }).join('');
    G.modal({ title: p.q, size: 'wide', body: '<div class="tags" style="margin-bottom:8px"><span class="pill">' + p.stage + '</span></div><div class="list">' + rows + '</div>', buttons: [{ label: 'Close' }, { label: 'Ask MIRO AI about this', cls: 'primary', fn: function () { G.merlin.ask('How do AI assistants answer “' + p.q + '”?'); } }] });
  }

  P.page = function (host) {
    var R = G.state.range, k = L.kpis(eng, R), board = L.brandBoard(eng, R);
    var tabs = [['all', 'All assistants']].concat(L.engines.map(function (e) { return [e.id, e.name]; }));
    var headHtml = G.head({
      title: 'AI visibility',
      actions: '<div class="seg" id="llm-eng">' + tabs.map(function (t) { return '<button data-e="' + t[0] + '" class="' + (eng === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div><button class="btn sm" data-alert="ai_share">' + G.ico('bell') + 'Set alert</button><button class="btn sm" data-export="topic">' + G.ico('download') + 'Export</button>'
    });
    var detail = '<div class="kpis">' + kpiHtml(k) + '</div>' +
      '<div class="grid g2 sect"><div class="card"><div class="card-h"><div><h3>Share of AI answers over time</h3><div class="sub">Share of answers that name each brand · ' + engName() + '</div></div></div><div id="llm-line"></div></div>' +
      '<div class="card"><div class="card-h"><div><h3>Share vs competitors</h3><div class="sub">Last ' + R + ' days · ' + engName() + '</div></div></div>' + G.chart.hbars(board.map(function (b) { return { label: b.brand.name + (b.brand.you ? ' (you)' : ''), value: +b.share.toFixed(1), color: b.brand.color }; }), { fmt: function (v) { return v.toFixed(1) + '%'; } }) +
      '<div class="tags" style="margin-top:12px">' + board.map(function (b) { return '<span class="pill ' + dcls(b.delta) + '">' + esc(b.brand.name) + ' ' + pts(b.delta) + '</span>'; }).join('') + '</div></div></div>' +
      '<div class="card flush sect"><div class="card-h" style="padding:18px 18px 0"><div><h3>By assistant</h3><div class="sub">Where you are strongest and weakest</div></div></div><div class="tbl-wrap"><table><thead><tr><th>Assistant</th><th>Share</th><th>30-day trend</th><th>Mention rate</th><th>Avg. position</th><th>Net sentiment</th><th>Accuracy</th></tr></thead><tbody>' +
      L.engineRows(R).map(function (x) { return '<tr><td><b style="color:' + x.e.color + '">' + esc(x.e.name) + '</b></td><td>' + x.k.share.toFixed(1) + '% <span class="' + dcls(x.k.shareDelta) + '" style="font-size:12px">' + pts(x.k.shareDelta) + '</span></td><td style="width:140px">' + G.chart.spark(x.spark, x.e.color, 120, 28) + '</td><td>' + Math.round(x.k.mention) + '%</td><td>' + (x.k.pos ? '#' + x.k.pos.toFixed(1) : '—') + '</td><td>' + (x.k.net >= 0 ? '+' : '') + Math.round(x.k.net) + '</td><td><span class="pill ' + (x.k.accuracy >= 90 ? 'pos' : x.k.accuracy >= 75 ? 'warn' : 'neg') + '">' + Math.round(x.k.accuracy) + '%</span></td></tr>'; }).join('') + '</tbody></table></div></div>' +
      '<div class="card flush sect"><div class="card-h" style="padding:18px 18px 0"><div><h3>Prompt tracker</h3><div class="sub">Where you appear when people ask AI about your category. Click a row to read the answers.</div></div><select class="chip-select" id="llm-stage" aria-label="Funnel stage"><option value="all">All stages</option>' + L.stages.map(function (s) { return '<option' + (stage === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div><div class="tbl-wrap"><table><thead><tr><th>Prompt</th><th>Stage</th>' + L.engines.filter(function (e) { return eng === 'all' || eng === e.id; }).map(function (e) { return '<th>' + esc(e.name) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      L.prompts.filter(function (p) { return stage === 'all' || p.stage === stage; }).map(function (p) { return '<tr class="clk" data-p="' + p.id + '" style="cursor:pointer"><td class="wrap"><b>' + esc(p.q) + '</b></td><td><span class="pill">' + p.stage + '</span></td>' + L.engines.filter(function (e) { return eng === 'all' || eng === e.id; }).map(function (e) { return '<td>' + posCell(L.results[p.id][e.id]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></div>' +
      '<div class="sect"><div class="sect-h"><h2 style="font-size:20px">How AI describes ' + esc(D.brand.name) + '</h2></div><div class="grid g3">' +
      L.descriptions().filter(function (d) { return eng === 'all' || eng === d.e.id; }).map(function (d) { return '<div class="card"><div class="card-h"><h3 style="color:' + d.e.color + '">' + esc(d.e.name) + '</h3>' + (d.flagged.length ? '<span class="pill neg">' + d.flagged.length + ' wrong claim' + (d.flagged.length > 1 ? 's' : '') + '</span>' : '<span class="pill pos">Accurate</span>') + '</div><p style="font-size:14px;line-height:1.6;margin-bottom:12px">“' + esc(d.text) + '”</p><div class="tags">' + d.themes.map(function (t) { return '<span class="pill">' + esc(t) + '</span>'; }).join('') + '</div></div>'; }).join('') + '</div></div>' +
      '<div class="grid g2 sect"><div class="card"><div class="card-h"><div><h3>Inaccurate claims to fix</h3><div class="sub">AI statements that contradict your facts</div></div></div>' + flaggedHtml() + '</div>' +
      '<div class="card"><div class="card-h"><div><h3>What AI cites</h3><div class="sub">Sources behind the answers · ' + engName() + '</div></div></div>' + G.chart.hbars(L.sources(eng).slice(0, 6).map(function (s) { return { label: s.name, value: s.n }; }), { fmt: function (v) { return v + ' cites'; } }) +
      '<div class="lbl" style="margin:16px 0 6px">Creators cited most</div><div class="list">' + L.creatorsCited().map(function (x) { return '<div class="li" style="padding:8px 0">' + G.avatar(x.c) + '<div class="b"><div class="t">' + esc(x.c.name) + '</div><div class="s muted">@' + esc(x.c.handle) + '</div></div><span class="pill">' + x.n + ' cites</span></div>'; }).join('') + '</div><a class="btn sm" style="margin-top:10px" href="creators.html">Find similar creators</a></div></div>' +
      '<div class="card sect"><div class="card-h"><h3>Recommended actions</h3><button class="btn sm" data-merlin="What should we do to improve our AI visibility?">' + G.ico('spark') + 'Ask MIRO AI</button></div><div class="list">' + L.actions(eng, R).map(function (a) { return '<div class="li"><div class="ic ' + a.sev + '">' + G.ico(a.sev === 'critical' ? 'shield' : a.sev === 'warning' ? 'bolt' : 'spark') + '</div><div class="b"><div class="t">' + esc(a.t) + '</div><div class="s muted">' + esc(a.d) + '</div></div></div>'; }).join('') + '</div></div>' +
      '<p class="muted" style="margin-top:14px;font-size:12.5px">Demo workspace: AI answers are simulated from a seeded prompt set. In production, Galleri5 re-runs your tracked prompts on each assistant daily.</p>';

    var rows = L.engineRows(R), weak = rows.slice().sort(function (a, z) { return a.k.share - z.k.share; })[0];
    var fl = L.flagged().filter(function (x) { return eng === 'all' || x.e.id === eng; }), crit = fl.filter(function (x) { return x.c.sev === 'critical'; })[0];
    var me = board.filter(function (b) { return b.brand.you; })[0], rank = board.indexOf(me) + 1, lead = board[0];
    var low = function (t) { return t.charAt(0).toLowerCase() + t.slice(1); };
    var cands = [];
    if (fl.length) { var f0 = crit || fl[0]; cands.push({ w: crit ? 90 : 60, h: 'AI is getting <em>' + fl.length + ' thing' + (fl.length > 1 ? 's' : '') + ' wrong</em> about ' + esc(D.brand.name) + '.', b: '<b>' + esc(f0.e.name) + '</b> ' + esc(low(f0.c.claim)) + ' The fact: ' + esc(f0.c.fact), a: 'Fix the wrong claims' }); }
    if (me.delta <= -2) cands.push({ w: -me.delta * 20, h: 'You’re losing ground in AI answers: your share is down <em>' + Math.abs(me.delta).toFixed(1) + ' points</em>.', b: 'The weakest assistant for you is <b>' + esc(weak.e.name) + '</b>, where you hold ' + weak.k.share.toFixed(0) + '% of answers.', a: 'See where you lose' });
    if (rank > 1) cands.push({ w: 40, h: esc(lead.brand.name) + ' shows up in AI answers more than you do.', b: '<b>' + lead.share.toFixed(0) + '%</b> of answers name them, versus <b>' + me.share.toFixed(0) + '%</b> for you.', a: 'See the prompts you miss' });
    cands.push({ w: 10, h: 'You’re the brand AI names most often.', b: 'You appear in <b>' + me.share.toFixed(0) + '%</b> of answers across ' + engName() + '.', a: 'See the numbers' });
    cands.sort(function (a, z) { return z.w - a.w; });
    var H = cands[0], gp = G.say;
    var mention = Math.round(k.mention), accCls = k.accuracy >= 90 ? 'good' : 'bad';
    var sig = [
      { k: 'Your share of AI answers', big: k.share.toFixed(0) + '%', info: null, spark: L.shareSeries(eng, 'Lumera').slice(-30), color: 'var(--text)', story: (k.shareDelta >= 0 ? gp.span('Up ' + k.shareDelta.toFixed(1) + ' pts', 'good') : gp.span('Down ' + Math.abs(k.shareDelta).toFixed(1) + ' pts', 'bad')) + ' ' + gp.prevPeriod() + '. ' + (rank === 1 ? 'You lead.' : esc(lead.brand.name) + ' leads with ' + lead.share.toFixed(0) + '%.') },
      { k: 'How often AI names you', big: mention + '%', story: 'You appear in <b>' + k.mentions + ' of ' + k.total + '</b> tracked answers. Weakest: <b>' + esc(weak.e.name) + '</b>.' },
      { k: 'How accurate it is', big: Math.round(k.accuracy) + '%', story: fl.length ? gp.span(fl.length + ' wrong claim' + (fl.length > 1 ? 's' : ''), 'bad') + ' to fix. Start with ' + esc((crit || fl[0]).e.name) + '.' : gp.span('Nothing wrong', 'good') + ' found.' }
    ];
    var mv = L.actions(eng, R).slice(0, 3).map(function (a) { return { t: esc(a.t), w: esc(a.d) }; });
    host.innerHTML = headHtml + G.hero({ eyebrow: 'AI answers, ' + engName(), headline: H.h, because: H.b, actions: [{ label: H.a, attrs: 'data-openmore', primary: true }, { label: 'Ask Miro', attrs: 'data-merlin="What should we do to improve our AI visibility?"' }] }) +
      G.stage({ id: 'llm-hero', title: 'How often each brand shows up in AI answers', note: 'Share of answers, last ' + R + ' days' }) + G.signals(sig) +
      '<div class="sect"><div class="sect-h"><h2>What to do next</h2></div>' + G.moves(mv) + '</div>' + G.more('See the numbers', detail, 'assistants, prompts, wrong claims, sources');
    G.chart.line('#llm-hero', { h: 240, label: 'Share of AI answers', fmt: function (v) { return v.toFixed(0) + '%'; }, tipFmt: function (v) { return v.toFixed(1) + '%'; }, labels: L.days.map(function (d) { return F.dy(d); }), series: L.brands.map(function (b, i) { var pal = G.palette(); return { name: b.name, color: pal[i], fill: false, dash: i === 3 ? '3 4' : '', data: L.shareSeries(eng, b.name).slice() }; }) });
    G.$$('[data-openmore]', host).forEach(function (b) { b.onclick = function () { var d = G.$('details.more', host); d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; });

    G.chart.line('#llm-line', {
      h: 260, label: 'Share of AI answers', fmt: function (v) { return v.toFixed(0) + '%'; }, tipFmt: function (v) { return v.toFixed(1) + '%'; }, labels: L.days.map(function (d) { return F.dy(d); }),
      series: L.brands.map(function (b, i) { var pal = G.palette(); return { name: b.name, color: pal[i], fill: false, dash: i === 3 ? '3 4' : '', data: L.shareSeries(eng, b.name).slice() }; })
    });
    G.$$('#llm-eng button', host).forEach(function (b) { b.onclick = function () { eng = b.dataset.e; G.store.set('llm_eng', eng); P.page(host); G.wire(host); }; });
    G.$('#llm-stage', host).onchange = function (e) { stage = e.target.value; P.page(host); G.wire(host); };
    G.$$('tr[data-p]', host).forEach(function (tr) { tr.onclick = function () { detail(L.prompts.filter(function (p) { return p.id === tr.dataset.p; })[0]); }; });
  };

  function flaggedHtml() {
    var f = L.flagged().filter(function (x) { return eng === 'all' || x.e.id === eng; });
    if (!f.length) return '<div class="empty"><b>No inaccurate claims</b>' + esc(engName()) + ' is describing your brand correctly.</div>';
    return '<div class="list">' + f.map(function (x) {
      return '<div class="li"><div class="ic ' + x.c.sev + '">' + G.ico(x.c.sev === 'critical' ? 'shield' : 'bolt') + '</div><div class="b"><div class="t">' + esc(x.e.name) + ': ' + esc(x.c.claim) + '</div><div class="s muted"><b>Fact:</b> ' + esc(x.c.fact) + '</div><div class="muted" style="font-size:12px;margin-top:4px">Prompt: “' + esc(x.p.q) + '”</div></div><span class="pill ' + x.c.sev + '">' + x.c.sev + '</span></div>';
    }).join('') + '</div>';
  }
})(window.G5 = window.G5 || {});
