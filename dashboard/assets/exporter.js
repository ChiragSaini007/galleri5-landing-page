/* Export Report: templates, section picker, live preview, PDF (print) / CSV / PPTX, scheduling */
(function (G) {
  var D = G.data, F = G.fmt, esc = G.esc;
  var X = G.exporter = {};

  /* ---------- shared insight helpers (also used by MIRO AI) ---------- */
  var I = G.insight = {};
  I.brand = function (plats) {
    var v = G.brandAgg('views', plats), e = G.brandAgg('engagements', plats), er = G.brandAgg('er', plats), r = G.brandAgg('reach', plats), s = G.brandAgg('sent', plats);
    return { views: v, eng: e, er: er, reach: r, sent: s };
  };
  I.formats = function () {
    var p = G.state.platform, m = {};
    (D.brandScope || D.campaigns).forEach(function (c) { c.posts.forEach(function (x) { if (x.platform !== p) return; var o = m[x.format] = m[x.format] || { format: x.format, posts: 0, views: 0, eng: 0 }; o.posts++; o.views += x.views; o.eng += x.likes + x.comments + x.shares; }); });
    var arr = Object.keys(m).map(function (k) { var o = m[k]; o.er = o.views ? o.eng / o.views * 100 : 0; return o; }).sort(function (a, z) { return z.views - a.views; });
    var tot = arr.reduce(function (s, o) { return s + o.views; }, 0) || 1; arr.forEach(function (o) { o.share = o.views / tot * 100; });
    return arr;
  };
  I.topPosts = function (n) {
    var all = []; (D.brandScope || D.campaigns).forEach(function (c) { c.posts.forEach(function (p) { all.push({ p: p, c: c }); }); });
    var plats = G.plats(); all = all.filter(function (x) { return plats.indexOf(x.p.platform) > -1; });
    all.sort(function (a, b) { return b.p.views - a.p.views; }); return all.slice(0, n || 6);
  };
  I.topCreators = function (n) {
    var m = {}, p = G.state.platform; (D.brandScope || D.campaigns).forEach(function (c) { c.creators.forEach(function (x) { var o = m[x.id] = m[x.id] || { id: x.id, views: 0, eng: 0, cost: 0, posts: 0 }; o.views += x[p]; o.eng += x.eng * (x[p] / Math.max(x.views, 1)); o.cost += x.cost * (x[p] / Math.max(x.views, 1)); }); c.posts.forEach(function (x) { if (x.platform === p && m[x.creator]) m[x.creator].posts++; }); });
    return Object.keys(m).map(function (k) { return m[k]; }).filter(function (o) { return o.views > 0; }).map(function (o) { o.er = o.views ? o.eng / o.views * 100 : 0; o.cpv = o.cost / Math.max(o.views, 1); o.roi = o.views * 0.22 / Math.max(o.cost, 1); return o; }).sort(function (a, b) { return b.views - a.views; }).slice(0, n || 6);
  };
  I.summary = function () {
    var p = G.state.platform, pn = G.platName(p), b = I.brand(), fm = I.formats(), top = fm[0];
    var you = G.compSov(D.brandComp || D.competitors[0])[0];
    var low = (D.brandScope || D.campaigns).filter(function (c) { return c.status === 'active' && c.platforms.indexOf(p) > -1 && c.elapsed > 0.1 && G.campPacing(c) != null; }).map(function (c) { return { c: c, plan: G.campPacing(c) }; }).sort(function (a, z) { return a.plan - z.plan; })[0];
    var text = 'On <b>' + pn + '</b>, ' + D.brand.name + ' drove <b>' + F.n(b.views.value) + '</b> views (' + F.delta(b.views.delta) + ') over the last ' + G.state.range + ' days at a <b>' + F.pct(b.er.value, 2) + '</b> engagement rate (' + (Math.abs(b.er.diff) < .05 ? 'holding steady' : (b.er.diff >= 0 ? '+' : '') + b.er.diff.toFixed(2) + ' pts') + '). Share of voice is <b>' + F.pct(you.sov) + '</b> among tracked rivals and net sentiment is <b>' + F.pct(b.sent.value, 0) + '</b>. ' + (low && low.plan < .85 ? '<b>' + esc(low.c.name) + '</b> is the campaign most at risk of missing its views goal on ' + pn + '.' : 'Campaigns on ' + pn + ' are broadly on pace.');
    var recs = [];
    if (low && low.plan < .85) recs.push({ t: 'Rescue ' + low.c.name, d: 'Delivery is at ' + Math.round(low.plan * 100) + '% of the goal trajectory on ' + pn + '. Add creators or boost the top posts this week.' });
    if (top) recs.push({ t: 'Double down on ' + top.format + 's', d: top.format + 's deliver ' + Math.round(top.share) + '% of your ' + pn + ' views at ' + F.pct(top.er, 1) + ' engagement — move budget towards the creators winning in this format.' });
    recs.push(Math.abs(b.er.diff) < .05 ? { t: 'Hold the line on engagement', d: 'Engagement rate is stable at ' + F.pct(b.er.value, 2) + '. Test one new hook per week to find the next step-up.' } : b.er.diff < 0 ? { t: 'Win back engagement', d: 'Engagement rate slipped ' + Math.abs(b.er.diff).toFixed(2) + ' pts. Add a clear question or CTA to the first line / first 10 seconds and reply to comments within the hour.' } : { t: 'Protect the engagement gain', d: 'Engagement rate is up ' + b.er.diff.toFixed(2) + ' pts. Reuse the hooks of your top 3 posts in the next wave.' });
    recs.push({ t: 'Respond to rival momentum', d: 'Petal & Co gained +5.1 pts share of voice on ' + pn + ' this week; review creator overlap before your Diwali window.' });
    return { text: text, recs: recs, b: b, you: you, low: low, formats: fm };
  };

  /* ---------- section builders ---------- */
  var none = function () { return '<p class="leg">No ' + G.platName(G.state.platform) + ' data for this section in the selected period.</p>'; };
  var tbl = function (cols, rows) { if (!rows.length) return none(); return '<table>' + '<thead><tr>' + cols.map(function (c) { return '<th>' + c.label + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + cols.map(function (c) { return '<td>' + (c.html ? c.html(r) : esc(c.v(r))) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'; };
  var csvPack = function (cols, rows) { return { cols: cols.map(function (c) { return { label: c.label, val: c.v }; }), rows: rows }; };
  var bar = function (pct, color) { return '<div style="height:8px;background:#eee;border-radius:5px;overflow:hidden"><div style="height:8px;width:' + Math.max(2, pct) + '%;background:' + color + '"></div></div>'; };

  var compFor = function (ctx) {
    var P = G.state.platform, on = function (c) { return c && c.platforms.indexOf(P) > -1; };
    if (ctx && ctx.competitorId) return D.competitors.filter(function (c) { return c.id === ctx.competitorId; })[0];
    return on(D.brandComp) ? D.brandComp : D.competitors.filter(function (c) { return on(c) && c.status !== 'completed'; })[0] || D.competitors.filter(on)[0] || null;
  };
  var SECTIONS = {
    summary: { title: 'AI summary', build: function () { var s = I.summary(); return { html: '<p class="lead">' + s.text + '</p>' }; } },
    kpis: { title: 'Headline KPIs', build: function () {
      var b = I.brand(), rows = [['Views', F.n(b.views.value), b.views.delta], ['Engagements', F.n(b.eng.value), b.eng.delta], ['Engagement rate', F.pct(b.er.value), b.er.delta], ['Reach', F.n(b.reach.value), b.reach.delta], ['Net sentiment', F.pct(b.sent.value, 0), b.sent.delta]];
      var cols = [{ label: 'Metric', v: function (r) { return r[0]; } }, { label: 'Value', v: function (r) { return r[1]; } }, { label: 'Change vs previous period', v: function (r) { return F.delta(r[2]); } }];
      return { html: '<div class="kp">' + rows.map(function (r) { return '<div><small>' + r[0] + '</small><b>' + r[1] + '</b><span class="' + (r[2] >= 0 ? 'up' : 'dn') + '">' + F.delta(r[2]) + '</span></div>'; }).join('') + '</div>', csv: csvPack(cols, rows) };
    } },
    formats: { title: 'Performance by format', build: function () {
      var rows = I.formats(), cols = [{ label: 'Format', v: function (r) { return r.format; } }, { label: 'Posts', v: function (r) { return r.posts; } }, { label: 'Views', v: function (r) { return F.n(r.views); } }, { label: 'Share of views', v: function (r) { return F.pct(r.share, 0); } }, { label: 'Engagement rate', v: function (r) { return F.pct(r.er, 2); } }];
      return { html: tbl(cols, rows), csv: csvPack(cols, rows) };
    } },
    trend: { title: 'Views trend', build: function () {
      var cur = G.ser(D.brand.daily, 'views').data, prv = G.ser(D.brand.daily, 'views', null, G.state.range).data, w = Math.max(1, Math.round(cur.length / 12)), pts = [], labs = G.rangeLabels();
      for (var i = 0; i < cur.length; i += w) pts.push({ d: labs[i], cur: G.sum(cur.slice(i, i + w)), prv: G.sum(prv.slice(i, i + w)) });
      var mx = Math.max.apply(null, pts.map(function (p) { return Math.max(p.cur, p.prv); })), col = G.state.platform === 'ig' ? '#8E3FD8' : '#D93A2B';
      var cols = [{ label: 'Period starting', v: function (r) { return r.d; } }, { label: 'Views', v: function (r) { return F.n(r.cur); } }, { label: 'Previous period', v: function (r) { return F.n(r.prv); } }];
      return { html: '<div class="bars">' + pts.map(function (p) { return '<div class="bcol" style="flex-direction:row;align-items:flex-end;gap:2px"><div style="height:' + (p.cur / mx * 100) + '%;background:' + col + '"></div><div style="height:' + (p.prv / mx * 100) + '%;background:#ccc"></div><small>' + p.d + '</small></div>'; }).join('') + '</div><p class="leg"><i style="background:' + col + '"></i>' + G.platName(G.state.platform) + ' <i style="background:#ccc"></i>Previous period</p>', csv: csvPack(cols, pts) };
    } },
    trend_ai: { title: 'Trend summary', build: function () {
      var T = G.trends, d = T.data(T.current()), a = T.ai(d, 0);
      return { html: '<p class="lead">' + esc(d.dash.category) + ' · ' + esc(d.dash.brand) + '</p><ol class="recs">' + a.summary.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol><p>' + esc(a.insight) + '</p>' };
    } },
    trend_opps: { title: 'Top trend opportunities', build: function () {
      var T = G.trends, d = T.data(T.current()), rows = d.trends.filter(function (t) { return t.stage !== 'Dormant' && t.stage !== 'Decelerating'; }).sort(function (a, z) { return z.score - a.score; }).slice(0, 8);
      var cols = [{ label: 'Trend', v: function (t) { return t.name; } }, { label: 'Stage', v: function (t) { return t.stage; } }, { label: 'Score', v: function (t) { return t.score; } }, { label: 'Posts', v: function (t) { return F.full(t.posts); } }, { label: 'WoW', v: function (t) { return t.wow == null ? 'NEW' : t.wow + '%'; } }, { label: 'Avg. engagement', v: function (t) { return F.full(t.avgEng); } }];
      return { html: tbl(cols, rows), csv: csvPack(cols, rows) };
    } },
    trend_stages: { title: 'Lifecycle mix', build: function () {
      var T = G.trends, d = T.data(T.current()), rows = T.stages.map(function (s) { var l = d.trends.filter(function (t) { return t.stage === s; }); return { s: s, n: l.length, posts: l.reduce(function (a, t) { return a + t.posts; }, 0), eng: l.reduce(function (a, t) { return a + t.totalEng; }, 0) }; });
      var cols = [{ label: 'Stage', v: function (r) { return r.s; } }, { label: 'Trends', v: function (r) { return r.n; } }, { label: 'Posts', v: function (r) { return F.full(r.posts); } }, { label: 'Engagement', v: function (r) { return F.n(r.eng); } }];
      return { html: tbl(cols, rows), csv: csvPack(cols, rows) };
    } },
    trend_brand: { title: 'Brand presence in trends', build: function () {
      var T = G.trends, d = T.data(T.current()), b = d.brand, rows = [['Trends present in', b.trendsPresent + ' of ' + d.trends.length], ['Mentions', b.mentions], ['Rank by mentions', '#' + b.rank + ' of ' + b.of], ['Share of mentions', F.pct(b.sov, 1)]].concat(d.missing.slice(0, 4).map(function (t) { return ['Missing: ' + t.name, t.stage + ' · score ' + t.score]; }));
      var cols = [{ label: 'Metric', v: function (r) { return r[0]; } }, { label: 'Value', v: function (r) { return r[1]; } }];
      return { html: tbl(cols, rows), csv: csvPack(cols, rows) };
    } },
    trend_playbook: { title: 'Content playbook', build: function () {
      var T = G.trends, d = T.data(T.current()), p = d.playbook, rows = p.hooks.slice(0, 6).map(function (h) { return { k: 'Hook', n: h.name, s: h.share + '%' }; }).concat(p.concepts.slice(0, 4).map(function (h) { return { k: 'Concept', n: h.name, s: h.share + '%' }; })).concat(p.formats.map(function (h) { return { k: 'Format', n: h.name, s: h.share + '%' }; }));
      var cols = [{ label: 'Type', v: function (r) { return r.k; } }, { label: 'Name', v: function (r) { return r.n; } }, { label: 'Share', v: function (r) { return r.s; } }];
      return { html: tbl(cols, rows), csv: csvPack(cols, rows) };
    } },
    content: { title: 'Top content', build: function () {
      var rows = I.topPosts(8), cols = [{ label: 'Creator', v: function (r) { return D.cById[r.p.creator].name; } }, { label: 'Platform', v: function (r) { return G.platName(r.p.platform); } }, { label: 'Format', v: function (r) { return r.p.format; } }, { label: 'Campaign', v: function (r) { return r.c.name; } }, { label: 'Views', v: function (r) { return F.n(r.p.views); } }, { label: 'ER', v: function (r) { return F.pct(r.p.er, 2); } }];
      return { html: tbl(cols, rows), csv: csvPack(cols, rows) };
    } },
    creators: { title: 'Top creators — cost vs return', build: function () {
      var rows = I.topCreators(8), cols = [{ label: 'Creator', v: function (r) { return D.cById[r.id].name; } }, { label: 'Views', v: function (r) { return F.n(r.views); } }, { label: 'ER', v: function (r) { return F.pct(r.er, 2); } }, { label: 'Spend', v: function (r) { return F.inr(r.cost); } }, { label: 'CPV', v: function (r) { return '₹' + r.cpv.toFixed(2); } }, { label: 'Return (x)', v: function (r) { return r.roi.toFixed(1) + '×'; } }];
      return { html: tbl(cols, rows), csv: csvPack(cols, rows) };
    } },
    campaigns: { title: 'Campaign performance', build: function (ctx) {
      var P = G.state.platform, list = ctx && ctx.campaignId ? D.campaigns.filter(function (c) { return c.id === ctx.campaignId; }) : D.campaigns.filter(function (c) { return c.platforms.indexOf(P) > -1; });
      if (ctx && ctx.campaignId) list = list.filter(function (c) { return c.platforms.indexOf(P) > -1; });
      var cols = [{ label: 'Campaign', v: function (c) { return c.name; } }, { label: 'Status', v: function (c) { return c.status; } }, { label: 'Platforms', v: function (c) { return c.platforms.map(G.platName).join(' + '); } }, { label: 'Views', v: function (c) { return F.n(G.campViews(c)); } }, { label: 'Goal', v: function (c) { return G.campPacing(c) == null ? 'No target' : F.n(c.goalViews); } }, { label: 'Pacing', v: function (c) { var x = G.campPacing(c); return x == null ? '–' : Math.round(x * 100) + '%'; } }, { label: 'Spend', v: function (c) { return c.hasBudget === false ? '–' : F.inr(c.budget); } }];
      return { html: tbl(cols, list), csv: csvPack(cols, list) };
    } },
    sov: { title: 'Share of voice', build: function (ctx) {
      var cd = compFor(ctx);
      if (!cd || cd.platforms.indexOf(G.state.platform) < 0) return { html: none() };
      var rows = G.compSov(cd), cols = [{ label: 'Brand', v: function (r) { return r.brand.name; } }, { label: 'Views', v: function (r) { return F.n(r.views); } }, { label: 'Share of voice', v: function (r) { return F.pct(r.sov); } }];
      return { html: tbl([{ label: 'Brand', html: function (r) { return '<b>' + esc(r.brand.name) + (r.brand.you ? ' (you)' : '') + '</b>'; } }, { label: 'Views', v: function (r) { return F.n(r.views); } }, { label: 'Share of voice', html: function (r) { return F.pct(r.sov) + bar(r.sov * 2, r.brand.you ? '#B58500' : '#888'); } }], rows), csv: csvPack(cols, rows) };
    } },
    rivals: { title: 'Competitor creators & paid vs organic', build: function (ctx) {
      var cd = compFor(ctx), rows = [];
      var P = G.state.platform, onP = function (id) { var x = D.cById[id]; return x && (P === 'ig' ? !!x.ig : !!x.yt_); };
      if (!cd || cd.platforms.indexOf(P) < 0) return { html: none() };
      cd.brands.forEach(function (b) { b.top.filter(function (t) { return onP(t.id); }).slice(0, 3).forEach(function (t) { rows.push({ b: b.name, t: t }); }); });
      var cols = [{ label: 'Brand', v: function (r) { return r.b; } }, { label: 'Creator', v: function (r) { return D.cById[r.t.id].name; } }, { label: 'Views', v: function (r) { return F.n(r.t.views); } }, { label: 'Paid', v: function (r) { return r.t.paid + '%'; } }, { label: 'Organic', v: function (r) { return r.t.organic + '%'; } }];
      return { html: tbl(cols, rows), csv: csvPack(cols, rows) };
    } },
    topics: { title: 'Topic landscape', build: function (ctx) {
      var list = ctx && ctx.topicId ? D.topics.filter(function (t) { return t.id === ctx.topicId; }) : D.topics, rows = [];
      list = list.filter(function (t) { return t.platforms.indexOf(G.state.platform) > -1; });
      list.forEach(function (t) { t.themes.slice(0, 4).forEach(function (th) { rows.push({ t: t.name, th: th }); }); });
      var cols = [{ label: 'Topic', v: function (r) { return r.t; } }, { label: 'Theme', v: function (r) { return r.th.name; } }, { label: 'Share', v: function (r) { return r.th.share + '%'; } }, { label: 'Growth', v: function (r) { return (r.th.growth > 0 ? '+' : '') + r.th.growth + '%'; } }, { label: 'Positive', v: function (r) { return r.th.sentiment + '%'; } }];
      return { html: tbl(cols, rows), csv: csvPack(cols, rows) };
    } },
    shortlist: { title: 'Creator shortlist', build: function (ctx) {
      var ids = G.store.get('lists', {}); var all = []; Object.keys(ids).forEach(function (k) { all = all.concat(ids[k].ids || []); });
      var rows = (all.length ? all : D.creators.slice(0, 8).map(function (c) { return c.id; })).filter(function (x, i, a) { return a.indexOf(x) === i; }).map(function (id) { return D.cById[id]; }).filter(Boolean);
      var P = G.state.platform, prof = function (c) { return P === 'ig' ? c.ig : c.yt_; };
      rows = rows.filter(function (c) { return !!prof(c); });
      var cols = [{ label: 'Creator', v: function (c) { return c.name; } }, { label: 'City', v: function (c) { return c.city; } }, { label: P === 'ig' ? 'IG followers' : 'YT subscribers', v: function (c) { var x = prof(c); return F.n(P === 'ig' ? x.followers : x.subs); } }, { label: 'Avg. views', v: function (c) { return F.n(prof(c).avgViews); } }, { label: 'ER', v: function (c) { return F.pct(prof(c).er, 2); } }, { label: 'Brand-fit', v: function (c) { return c.fit; } }, { label: 'Est. cost', v: function (c) { return F.inr(c.cost); } }, { label: 'Return (x)', v: function (c) { return c.roi + '×'; } }];
      return { html: tbl(cols, rows), csv: csvPack(cols, rows) };
    } },
    alerts: { title: 'Alerts & risks', build: function () {
      var rows = G.alerts.inbox().slice(0, 6), cols = [{ label: 'Severity', v: function (e) { return e.sev; } }, { label: 'Alert', v: function (e) { return e.title; } }, { label: 'When', v: function (e) { return F.ago(e.t); } }];
      return { html: tbl(cols, rows), csv: csvPack(cols, rows) };
    } },
    recs: { title: 'Recommended actions', build: function () { var s = I.summary(); return { html: '<ol class="recs">' + s.recs.map(function (r) { return '<li><b>' + esc(r.t) + '.</b> ' + esc(r.d) + '</li>'; }).join('') + '</ol>' }; } },
    ai_search: { title: 'How AI assistants describe the brand', build: function () {
      var R = G.state.range, cols = [{ label: 'Assistant', v: function (r) { return r.e.name; } }, { label: 'Share of answers', v: function (r) { return r.k.share.toFixed(1) + '%'; } }, { label: 'Mention rate', v: function (r) { return Math.round(r.k.mention) + '%'; } }, { label: 'Avg. position', v: function (r) { return r.k.pos ? '#' + r.k.pos.toFixed(1) : '—'; } }, { label: 'Accuracy', v: function (r) { return Math.round(r.k.accuracy) + '%'; } }];
      var rows = G.llm.engineRows(R), bad = G.llm.flagged();
      return { html: '<p>Across ChatGPT, Gemini, Claude, Perplexity and Google AI Overviews, ' + esc(D.brand.name) + ' appears in <b>' + G.llm.kpis('all', R).share.toFixed(1) + '%</b> of tracked category answers. ' + (bad.length ? '<b>' + bad.length + ' inaccurate claim' + (bad.length > 1 ? 's' : '') + '</b> need correcting: ' + bad.slice(0, 2).map(function (x) { return esc(x.e.name) + ' — ' + esc(x.c.claim); }).join('; ') + '.' : 'No inaccurate claims found.') + '</p>' + tbl(cols, rows), csv: csvPack(cols, rows) };
    } }
  };
  G.campPacing = function (c) { if (c.hasTarget === false || !c.goalViews) return null; var t = c.goalType === 'eng' ? c.posts.reduce(function (s, p) { return s + p.likes + p.comments + p.shares; }, 0) : c.goalType === 'orders' ? c.links.orders : c.posts.reduce(function (s, p) { return s + p.views; }, 0); return t / (c.goalViews || 1); };
  G.campViews = function (c) { return c.posts.reduce(function (s, p) { return p.platform === G.state.platform ? s + p.views : s; }, 0); };

  var TEMPLATES = {
    exec: { name: 'Executive one-pager', desc: 'The 60-second view for leadership: KPIs, platform split, risks and next steps.', sections: ['summary', 'kpis', 'formats', 'trend', 'content', 'recs'] },
    pulse: { name: 'Weekly brand pulse', desc: 'What changed this week and what to do about it.', sections: ['summary', 'kpis', 'formats', 'sov', 'recs'] },
    campaign: { name: 'Campaign wrap-up', desc: 'Delivery vs goal, creator cost-vs-return, top content and learnings.', sections: ['summary', 'campaigns', 'creators', 'content', 'recs'] },
    competitor: { name: 'Competitor teardown', desc: 'Share of voice, rival creators with paid-vs-organic split, and gaps.', sections: ['sov', 'rivals', 'formats', 'recs'] },
    topic: { name: 'Topic brief', desc: 'Themes, growth, sentiment and and what to do about it.', sections: ['topics', 'recs'] },
    trends: { name: 'Trend opportunity brief', desc: 'Lifecycle mix, top opportunities, brand presence and the content playbook for your category.', sections: ['trend_ai', 'trend_opps', 'trend_stages', 'trend_brand', 'trend_playbook', 'recs'] },
    creators: { name: 'Creator shortlist', desc: 'Shortlisted creators with brand-fit, cost and return.', sections: ['shortlist', 'creators'] }
  };
  X.templates = TEMPLATES; X.sections = SECTIONS;

  /* ---------- build the report document ---------- */
  X.build = function (o) {
    var keep = { platform: G.state.platform, range: G.state.range };
    G.state.platform = o.platform; G.state.range = o.range;
    var parts = [], csv = [];
    try {
      o.sections.forEach(function (id) { var s = SECTIONS[id]; if (!s) return; var r = s.build(o.ctx || {}); parts.push({ id: id, title: s.title, html: r.html }); if (r.csv) csv.push({ title: s.title, csv: r.csv }); });
    } finally { G.state.platform = keep.platform; G.state.range = keep.range; }
    var tpl = Object.assign({}, TEMPLATES[o.template] || { name: 'Custom report', desc: '', sections: o.sections }, o.title ? { name: o.title } : {});
    var period = F.dy(D.days[D.days.length - o.range]) + ' – ' + F.dy(D.days[D.days.length - 1]);
    var html = '<!doctype html><html><head><meta charset="utf-8"><title>' + esc(tpl.name) + ' — Lumera</title><style>' +
      '*{box-sizing:border-box}body{font:13px/1.55 Inter,-apple-system,Segoe UI,sans-serif;color:#18150F;margin:0;padding:36px 42px;background:#fff}' +
      '.top{display:flex;justify-content:space-between;border-bottom:3px solid #F5C400;padding-bottom:14px;margin-bottom:22px}.top h1{font:400 28px Georgia,serif;margin:4px 0}.top small{color:#726B5C;text-transform:uppercase;letter-spacing:.1em;font-size:10.5px;font-weight:700}' +
      'h2{font:400 18px Georgia,serif;margin:26px 0 10px;padding-bottom:6px;border-bottom:1px solid #e6e0d0}.lead{font-size:14.5px;line-height:1.65}' +
      'table{width:100%;border-collapse:collapse;font-size:12px}th{text-align:left;background:#f6f1e3;padding:7px 9px;font-size:10.5px;text-transform:uppercase;letter-spacing:.06em}td{padding:7px 9px;border-bottom:1px solid #eee}' +
      '.kp{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}.kp div{border:1px solid #e6e0d0;border-radius:10px;padding:10px}.kp small{color:#726B5C;display:block;font-size:11px}.kp b{font-size:20px;display:block}.up{color:#2E8F58;font-weight:600}.dn{color:#C2412D;font-weight:600}' +
      '.bars{display:flex;gap:6px;align-items:flex-end;height:140px;border-bottom:1px solid #ddd}.bcol{flex:1;display:flex;flex-direction:column-reverse;height:100%;justify-content:flex-start;position:relative}.bcol small{position:absolute;bottom:-18px;font-size:9px;color:#888;white-space:nowrap}.bcol div{width:100%}.leg{margin-top:24px;color:#555}.leg i{display:inline-block;width:9px;height:9px;margin:0 5px 0 12px;border-radius:2px}' +
      '.recs li{margin:6px 0}.note{background:#fff8d6;border-left:3px solid #F5C400;padding:10px 12px;margin:0 0 6px}.foot{margin-top:30px;color:#999;font-size:10.5px;border-top:1px solid #eee;padding-top:10px}' +
      '@media print{body{padding:0}h2{break-after:avoid}table,.kp{break-inside:avoid}}</style></head><body>' +
      '<div class="top"><div><small>Galleri5 Social Intelligence</small><h1>' + esc(tpl.name) + '</h1><div style="color:#726B5C">Lumera · ' + esc(period) + ' · ' + G.platName(o.platform) + '</div></div><div style="text-align:right;color:#726B5C;font-size:11px">Generated ' + new Date().toLocaleString('en-IN') + '<br>Demo data</div></div>' +
      (o.note ? '<p class="note">' + esc(o.note) + '</p>' : '') + parts.map(function (p) { return '<h2>' + p.title + '</h2>' + p.html; }).join('') +
      '<div class="foot">Instagram and YouTube are reported separately. Views is the unified metric across all formats. Figures are from the seeded demo workspace.</div></body></html>';
    return { html: html, csv: csv, parts: parts, tpl: tpl, period: period };
  };

  /* ---------- shared actions (used by the export modal and by Miro Chat) ---------- */
  X.log = function (doc, fmt, plat) {
    var log = G.store.get('exports', []); log.unshift({ t: Date.now(), name: doc.tpl.name, fmt: fmt, period: doc.period, plat: plat });
    G.store.set('exports', log.slice(0, 20));
  };
  X.schedule = function (o) {
    var sc = G.store.get('schedules', []); sc.unshift({ id: 's' + Date.now(), name: o.name, freq: o.freq, ch: o.ch, to: o.to, plat: o.plat }); G.store.set('schedules', sc);
    G.toast('Scheduled: ' + o.freq + ' via ' + o.ch); return sc[0];
  };
  X.saved = function () { return G.store.get('saved_reports', []); };
  X.save = function (o) {
    var all = X.saved(), r = { id: 'sr' + Date.now(), t: Date.now(), name: o.name, template: o.template, sections: o.sections, platform: o.platform, range: o.range, note: o.note || '', title: o.title || '' };
    all.unshift(r); G.store.set('saved_reports', all.slice(0, 20)); return r;
  };
  X.download = function (fmt, last, tplKey, plat, frame) {
    var slug = 'galleri5-' + (tplKey || 'custom') + '-report';
    if (fmt === 'pdf') {
      var done = false;
      try { if (frame && frame.contentWindow) { frame.contentWindow.focus(); frame.contentWindow.print(); done = true; } } catch (e) { }
      if (!done) { var w = window.open('', '_blank'); if (!w) { G.toast('Allow pop-ups to save as PDF'); return; } w.document.write(last.html); w.document.close(); w.focus(); setTimeout(function () { w.print(); }, 300); }
      X.log(last, 'PDF', plat);
    } else if (fmt === 'csv') {
      var cols = [{ label: 'Section', key: 'section' }], rows = [];
      last.csv.forEach(function (s) { rows.push({ section: '— ' + s.title + ' —' }); var hdr = { section: '' }; s.csv.cols.forEach(function (c, i) { hdr['c' + i] = c.label; }); rows.push(hdr); s.csv.rows.forEach(function (r) { var row = { section: '' }; s.csv.cols.forEach(function (c, i) { row['c' + i] = c.val(r); }); rows.push(row); }); });
      var max = Math.max.apply(null, last.csv.map(function (s) { return s.csv.cols.length; }).concat([1]));
      for (var i = 0; i < max; i++) cols.push({ label: '', key: 'c' + i });
      G.csv(slug, cols, rows); X.log(last, 'CSV', plat); G.toast('CSV downloaded');
    } else {
      loadPptx(function () {
        var p = new window.PptxGenJS(); p.layout = 'LAYOUT_WIDE';
        var s0 = p.addSlide(); s0.background = { color: '0A0A0A' }; s0.addText('Galleri5 Social Intelligence', { x: .6, y: .6, fontSize: 14, color: 'F5C400', bold: true }); s0.addText(last.tpl.name, { x: .6, y: 1.4, fontSize: 40, color: 'F0EDE8', fontFace: 'Georgia' }); s0.addText('Lumera · ' + last.period, { x: .6, y: 2.6, fontSize: 18, color: '8C887F' });
        last.csv.forEach(function (sec) {
          var s = p.addSlide(); s.addText(sec.title, { x: .5, y: .35, fontSize: 24, fontFace: 'Georgia', color: '18150F' });
          var head = sec.csv.cols.map(function (c) { return { text: c.label, options: { bold: true, fill: { color: 'F6F1E3' }, fontSize: 11 } }; });
          var data = [head].concat(sec.csv.rows.slice(0, 9).map(function (r) { return sec.csv.cols.map(function (c) { return { text: String(c.val(r)), options: { fontSize: 11 } }; }); }));
          s.addTable(data, { x: .5, y: 1.2, w: 12.3, border: { type: 'solid', color: 'E6E0D0', pt: .5 } });
        });
        var sm = I.summary(), sl = p.addSlide(); sl.addText('What to do next', { x: .5, y: .35, fontSize: 24, fontFace: 'Georgia' });
        sl.addText(sm.recs.map(function (r) { return { text: r.t + ' — ' + r.d, options: { bullet: true, breakLine: true, fontSize: 15 } }; }), { x: .6, y: 1.3, w: 12, h: 4.5, valign: 'top' });
        p.writeFile({ fileName: slug + '.pptx' }); X.log(last, 'PPTX', plat); G.toast('PowerPoint downloaded');
      });
    }
  };

  /* ---------- modal ---------- */
  X.open = function (o) {
    o = o || {};
    var tid = o.template && TEMPLATES[o.template] ? o.template : 'exec';
    var ctx = o.ctx || {};
    var sel = (o.sections && o.sections.length ? o.sections : TEMPLATES[tid].sections).slice();
    var all = Object.keys(SECTIONS);
    var body = '<div class="row2"><div class="field"><label>Template</label><select id="ex-t">' + Object.keys(TEMPLATES).map(function (k) { return '<option value="' + k + '"' + (k === tid ? ' selected' : '') + '>' + TEMPLATES[k].name + '</option>'; }).join('') + '</select><div class="hint" id="ex-d"></div></div>' +
      '<div class="field"><label>Scope</label><div class="row2"><select id="ex-p"><option value="ig">Instagram</option><option value="yt">YouTube</option></select><select id="ex-r"><option value="7">7 days</option><option value="30">30 days</option><option value="90">90 days</option></select></div></div></div>' +
      '<div class="field"><label>Sections</label><div class="tags" id="ex-s"></div></div>' +
      '<div class="field"><label>Note to reader (optional)</label><input id="ex-n" placeholder="e.g. Sharing ahead of Monday’s review — focus on the YouTube sentiment dip"></div>' +
      '<div class="card" style="background:var(--surface-2);margin-bottom:12px"><div class="li" style="padding:0;border:0"><div class="b"><div class="t">Schedule this report</div><div class="s">Send automatically to email, WhatsApp or Slack</div></div><label class="switch"><input type="checkbox" id="ex-sc"><span></span></label></div><div id="ex-sch" style="display:none;margin-top:12px"><div class="row2"><div class="field"><label>Frequency</label><select id="ex-f"><option>Every Monday 9:00</option><option>Daily 9:00</option><option>1st of every month</option></select></div><div class="field"><label>Channel</label><select id="ex-c"><option>Email</option><option>WhatsApp</option><option>Email + WhatsApp</option><option>Slack</option></select></div></div><div class="field"><label>Recipients</label><input id="ex-rc" value="brand-team@lumera.in"></div></div></div>' +
      '<div class="lbl" style="margin-bottom:8px">Preview</div><iframe id="ex-fr" style="width:100%;height:340px;border:1px solid var(--border);border-radius:12px;background:#fff"></iframe>';
    var m = G.modal({ title: 'Export report', size: 'wide', body: body, buttons: [
      { label: 'Copy share link', fn: function () { var u = location.origin + location.pathname.replace(/[^/]*$/, '') + 'reports.html#r=' + Math.random().toString(36).slice(2, 8); try { navigator.clipboard.writeText(u); } catch (e) { } G.toast('Share link copied (demo)'); return false; } },
      { label: 'CSV', fn: function () { dl('csv'); return false; } },
      { label: 'PowerPoint', fn: function () { dl('pptx'); return false; } },
      { label: G.ico('download') + 'Download PDF', cls: 'primary', fn: function () { dl('pdf'); return false; } }
    ] });
    var $ = function (s) { return m.el.querySelector(s); };
    if (o.note) $('#ex-n').value = o.note;
    $('#ex-p').value = o.platform || G.state.platform; $('#ex-r').value = String(o.range || G.state.range);
    function chips() {
      $('#ex-s').innerHTML = all.map(function (id) { return '<button type="button" class="tag ' + (sel.indexOf(id) > -1 ? 'on' : '') + '" data-id="' + id + '">' + SECTIONS[id].title + '</button>'; }).join('');
      m.el.querySelectorAll('#ex-s .tag').forEach(function (t) { t.onclick = function () { var i = sel.indexOf(t.dataset.id); if (i > -1) sel.splice(i, 1); else sel.push(t.dataset.id); sel.sort(function (a, b) { return all.indexOf(a) - all.indexOf(b); }); chips(); preview(); }; });
    }
    function opts() { return { template: $('#ex-t').value, sections: sel, platform: $('#ex-p').value, range: +$('#ex-r').value, note: $('#ex-n').value, ctx: ctx, title: $('#ex-t').value === tid ? o.title : '' }; }
    var last;
    function preview() { last = X.build(opts()); $('#ex-fr').srcdoc = last.html; $('#ex-d').textContent = TEMPLATES[$('#ex-t').value].desc; }
    $('#ex-t').onchange = function () { sel = TEMPLATES[$('#ex-t').value].sections.slice(); chips(); preview(); };
    ['#ex-p', '#ex-r'].forEach(function (s) { $(s).onchange = preview; });
    var nt; $('#ex-n').oninput = function () { clearTimeout(nt); nt = setTimeout(preview, 350); };
    $('#ex-sc').onchange = function (e) { $('#ex-sch').style.display = e.target.checked ? '' : 'none'; };
    chips(); preview();

    function dl(fmt) {
      if (!sel.length) { G.toast('Pick at least one section'); return; }
      preview();
      X.download(fmt, last, $('#ex-t').value, $('#ex-p').value, $('#ex-fr'));
      if ($('#ex-sc').checked) X.schedule({ name: last.tpl.name, freq: $('#ex-f').value, ch: $('#ex-c').value, to: $('#ex-rc').value, plat: $('#ex-p').value });
    }
  };
  function loadPptx(cb) {
    if (window.PptxGenJS) return cb();
    G.toast('Preparing PowerPoint…');
    var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pptxgenjs/3.12.0/pptxgen.bundle.js'; s.onload = cb; s.onerror = function () { G.toast('Could not load PowerPoint exporter — use PDF or CSV'); }; document.head.appendChild(s);
  }

  /* ---------- Reports page ---------- */
  X.page = function (host) {
    var sch = G.store.get('schedules', []), log = G.store.get('exports', []);
    host.innerHTML = G.head({ title: 'Reports', actions: '<button class="btn primary" data-export="exec">' + G.ico('download') + 'New report</button>' }) +
      '<div class="grid g3">' + Object.keys(TEMPLATES).map(function (k) { var t = TEMPLATES[k]; var ICO = { exec: 'home', pulse: 'bolt', campaign: 'target', competitor: 'chart', topic: 'ear', trends: 'bolt', llm: 'spark', creators: 'users' }; return '<div class="card tpl" data-export="' + k + '"><i class="tpl-ic">' + G.ico(ICO[k] || 'file') + '</i><div class="big">' + t.name + '</div><p class="muted" style="margin-top:8px;font-size:14px;line-height:1.5">' + t.desc + '</p><div class="muted" style="margin-top:14px;font-size:12.5px">' + t.sections.length + ' sections</div></div>'; }).join('') + '</div>' +
      (X.saved().length ? '<div class="card sect"><div class="card-h"><div><h3>Saved reports</h3><div class="sub">Reports you built in Miro Chat</div></div></div><div class="list">' + X.saved().map(function (r) { return '<div class="li"><div class="ic">' + G.ico('file') + '</div><div class="b"><div class="t">' + esc(r.name) + '</div><div class="s muted">' + G.platName(r.platform) + ' · last ' + r.range + ' days · ' + r.sections.length + ' sections · ' + new Date(r.t).toLocaleDateString('en-IN') + '</div></div><button class="btn sm" data-sr="' + r.id + '">Open</button> <button class="btn sm ghost" data-srx="' + r.id + '" aria-label="Remove saved report">✕</button></div>'; }).join('') + '</div></div>' : '') +
      '<div class="grid g2 sect"><div class="card"><div class="card-h"><h3>Scheduled reports</h3></div>' + (sch.length ? '<div class="list">' + sch.map(function (s) { return '<div class="li"><div class="ic info">' + G.ico('clock') + '</div><div class="b"><div class="t">' + esc(s.name) + '</div><div class="s">' + esc(s.freq) + ' · ' + esc(s.ch) + ' · ' + esc(s.to) + '</div></div><button class="btn sm ghost danger" data-rm="' + s.id + '">Remove</button></div>'; }).join('') + '</div>' : '<div class="empty"><b>Nothing scheduled</b>Turn on “Schedule this report” when exporting to get it automatically.</div>') + '</div>' +
      '<div class="card"><div class="card-h"><h3>Recent exports</h3></div>' + (log.length ? '<div class="list">' + log.map(function (l) { return '<div class="li"><div class="ic">' + G.ico('file') + '</div><div class="b"><div class="t">' + esc(l.name) + '</div><div class="s">' + esc(l.fmt) + ' · ' + esc(l.period) + ' · ' + F.ago(l.t) + '</div></div></div>'; }).join('') + '</div>' : '<div class="empty"><b>No exports yet</b>Your downloads will show up here.</div>') + '</div></div>';
    G.$$('[data-sr]', host).forEach(function (b) { b.onclick = function () { var r = X.saved().filter(function (x) { return x.id === b.dataset.sr; })[0]; if (r) X.open({ template: r.template, sections: r.sections, platform: r.platform, range: r.range, note: r.note, title: r.title }); }; });
    G.$$('[data-srx]', host).forEach(function (b) { b.onclick = function () { G.store.set('saved_reports', X.saved().filter(function (x) { return x.id !== b.dataset.srx; })); X.page(host); G.wire(host); }; });
    G.$$('[data-rm]', host).forEach(function (b) { b.onclick = function () { G.store.set('schedules', sch.filter(function (s) { return s.id !== b.dataset.rm; })); X.page(host); G.wire(host); }; });
  };
  /* Reports and export are coming soon: every entry point opens the preview instead of the builder */
  X.open = function () { G.soon('reports'); };
})(window.G5 = window.G5 || {});
