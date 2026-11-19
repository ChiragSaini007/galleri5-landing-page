/* MIRO AI — dashboard-scoped brand intelligence copilot.
   Each dashboard owns its data. MIRO AI answers ONLY from the dashboard you are on; questions that belong to another
   dashboard are cross-sold with a link instead of mixing data. Demo build: answers come from an intent matcher over the
   seeded data. Swap `answer()` for an API call to go live. */
(function (G) {
  var D = G.data, F = G.fmt, esc = G.esc;
  var M = G.merlin = {};
  var root, msgsEl, ctxEl, input, sugEl, busy = false, actStore = {}, lastQ = '';

  var PAGES = {
    brand: { name: 'Brand Dashboard', href: 'index.html' },
    campaigns: { name: 'Campaign Insights', href: 'campaigns.html' },
    competitors: { name: 'Competitor Insights', href: 'competitors.html' },
    topics: { name: 'Topic Insights', href: 'topics.html' },
    trends: { name: 'Trend Insights', href: 'trends.html' },
    creators: { name: 'Creator Discovery', href: 'creators.html' },
    llm: { name: 'LLM Insights', href: 'llm.html' },
    alerts: { name: 'Alerts', href: 'alerts.html' },
    reports: { name: 'Reports', href: 'reports.html' },
    miro: { name: 'Miro Chat', href: 'miro.html' }
  };
  var SUGGEST = {
    brand: ['What changed this week?', 'Why did sentiment dip?', 'Which format is working best?', 'When should we post?'],
    campaigns: ['Which campaign is behind plan?', 'Top creators by cost vs return', 'Which format is working best?', 'What should we do next?'],
    competitors: ['Who is winning share of voice?', 'Which rival creators overlap with us?', 'Where are we behind rivals?', 'What should we counter-program?'],
    topics: ['Which themes are rising?', 'Who drives this topic?', 'What is the sentiment?', 'Where is it happening?'],
    trends: ['What are the top trend opportunities?', 'Which trends are we missing from?', 'Which hook should we use?', 'What should we avoid?'],
    creators: ['Best creators for skincare?', 'Who gives the best return?', 'Who has the most authentic audience?', 'Who is cheapest per view?'],
    alerts: ['What needs attention right now?', 'Which alerts are critical?', 'Set up an alert for sentiment drops'],
    reports: ['Build a weekly exec report', 'Create a competitor teardown', 'Make a trend opportunity brief'],
    llm: ['How do AI assistants describe us?', 'Which claims are wrong?', 'Where are we missing from AI answers?', 'Who is winning in AI answers?']
  };

  function block(html) { return '<div class="blk">' + html + '</div>'; }
  function miniTable(cols, rows) { return '<div class="tbl-wrap"><table style="font-size:12px"><thead><tr>' + cols.map(function (c) { return '<th style="position:static;padding:6px 8px">' + c + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td style="padding:6px 8px">' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }
  function go(href, label) { return { label: label, fn: function () { location.href = href; } }; }
  var has = function (t, re) { return re.test(t); };
  var page = function () { return (window.G5ctx && window.G5ctx.page) || 'brand'; };
  var plat = function () { return G.state.platform; };
  var pn = function () { return G.platName(plat()); };

  /* ---------- which dashboard owns a question ---------- */
  var OWNERS = [
    { page: 'llm', re: /\bai\b|chatgpt|gemini|perplexity|assistant|\bllm\b|how (do|does) .* describe/ },
    { page: 'competitors', re: /competitor|rival|share of voice|\bsov\b|benchmark|beating|petal|nuvo|aur[eé]a/ },
    { page: 'trends', re: /\btrend|emerging|lifecycle|accelerat|decelerat|playbook|\bhooks?\b|opportunit|missing from|should we join/ },
    { page: 'topics', re: /\btopic|\bthemes?\b|conversation|k-beauty|kbeauty/ },
    { page: 'campaigns', re: /campaign|pacing|behind plan|cost per view|\bcpv\b|wrap-?up|diwali|glow serum/ },
    { page: 'creators', re: /shortlist|creator|influencer|who should|authentic|recommend/ }
  ];
  function ownerOf(t) { for (var i = 0; i < OWNERS.length; i++) if (OWNERS[i].re.test(t)) return OWNERS[i].page; return null; }

  function crossSell(owner) {
    var p = PAGES[owner];
    return { text: 'That question belongs to <b>' + p.name + '</b>, which keeps its own data separate from this dashboard so numbers never get mixed. Open it and ask me there.', actions: [go(p.href, 'Open ' + p.name)], src: 'Dashboard scope' };
  }

  /* ---------- per-dashboard answerers (each reads only its own data) ---------- */
  function brandPosts() { var from = +D.days[D.days.length - G.state.range]; return D.brand.posts.filter(function (p) { return p.platform === plat() && +p.date >= from; }); }
  function fmtAgg(posts) {
    var m = {}; posts.forEach(function (p) { var o = m[p.format] = m[p.format] || { format: p.format, posts: 0, views: 0, eng: 0 }; o.posts++; o.views += p.views; o.eng += p.likes + p.comments + p.shares; });
    var a = Object.keys(m).map(function (k) { var o = m[k]; o.er = o.views ? o.eng / o.views * 100 : 0; return o; }).sort(function (x, z) { return z.views - x.views; });
    var tot = a.reduce(function (s, o) { return s + o.views; }, 0) || 1; a.forEach(function (o) { o.share = o.views / tot * 100; }); return a;
  }

  function ansBrand(t) {
    var P = plat(), b = { views: G.brandAgg('views'), eng: G.brandAgg('engagements'), er: G.brandAgg('er'), sent: G.brandAgg('sent'), reach: G.brandAgg('reach') };
    var posts = brandPosts(), fm = fmtAgg(posts);
    if (has(t, /why|drop|dip|fell|decline|down|worse|reason|happen|sentiment|negative|comment/)) {
      /* only signals that are computed from the data; no invented causes */
      var R = G.state.range, i0 = D.days.length - R, i1 = D.days.length - 2 * R;
      var prevPosts = i1 >= 0 ? D.brand.posts.filter(function (p) { return p.platform === P && +p.date >= +D.days[i1] && +p.date < +D.days[i0]; }) : null;
      var sd = b.sent.diff, drv = [];
      drv.push('Net sentiment is <b>' + F.pct(b.sent.value, 0) + '</b> and moved <b>' + (sd >= 0 ? '+' : '') + sd.toFixed(1) + ' pts</b>' + (sd >= 0 ? ', so it has <b>not</b> dropped.' : '.'));
      drv.push('Views moved <b>' + F.delta(b.views.delta) + '</b> and engagement rate moved <b>' + (b.er.diff >= 0 ? '+' : '') + b.er.diff.toFixed(2) + ' pts</b>.');
      if (prevPosts) drv.push('You published <b>' + posts.length + '</b> posts vs <b>' + prevPosts.length + '</b> in the previous ' + R + ' days.');
      if (fm.length > 1) drv.push('<b>' + esc(fm[0].format) + 's</b> carry ' + Math.round(fm[0].share) + '% of your views at ' + F.pct(fm[0].er, 1) + ' engagement; <b>' + esc(fm[fm.length - 1].format) + 's</b> carry ' + Math.round(fm[fm.length - 1].share) + '% at ' + F.pct(fm[fm.length - 1].er, 1) + '.');
      return { text: 'On <b>' + pn() + '</b>, here is what the numbers show for the last ' + R + ' days:<ul style="margin:8px 0 0 18px">' + drv.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul><div class="muted" style="margin-top:8px;font-size:12.5px">I can see these numbers, but not why individual people felt a certain way. Read the actual comments in the Sentiment tab of the Brand Dashboard.</div>', blocks: [block('<div class="lbl" style="margin-bottom:6px">Net sentiment</div>' + G.chart.spark(b.sent.series, G.color(P), 300, 40))], actions: [go('index.html', 'Open Brand Dashboard')], src: 'Brand Dashboard · your channel' };
    }
    if (has(t, /format|reel|short|carousel|best|top post|content|post/)) {
      var top = posts.slice().sort(function (a, z) { return z.views - a.views; }).slice(0, 3);
      return { text: 'On your <b>' + pn() + '</b> channel' + (fm[0] ? ', <b>' + fm[0].format + 's</b> carry ' + Math.round(fm[0].share) + '% of views at ' + F.pct(fm[0].er, 1) + ' engagement.' : '.'), blocks: [block(miniTable(['Format', 'Posts', 'Views', 'ER'], fm.map(function (r) { return [r.format, r.posts, F.n(r.views), F.pct(r.er, 1)]; }))), block('<div class="lbl" style="margin-bottom:6px">Top posts</div>' + miniTable(['Post', 'Views', 'ER'], top.map(function (p) { return [esc(p.title), F.n(p.views), F.pct(p.er, 1)]; })))], src: 'Brand Dashboard · your posts' };
    }
    if (has(t, /when|time|post at|schedule|window/)) return { text: 'Your best window on <b>' + pn() + '</b> is <b>Saturday–Sunday, 8–10 PM IST</b>, which earns about 1.3× the average views. Weekday mornings are the quietest.', src: 'Brand Dashboard · best time to post' };
    if (has(t, /audience|who|gender|age|city|cities/)) {
      var a = D.brand.audience[P];
      return { text: 'Your ' + pn() + ' audience is <b>' + a.female + '% female</b>, with most people aged 18–34. Top cities: ' + a.cities.slice(0, 3).map(function (c) { return c.city; }).join(', ') + '.', src: 'Brand Dashboard · audience' };
    }
    if (has(t, /need|attention|urgent|priority|today|risk/)) {
      var last = posts.length ? Math.round((D.today - Math.max.apply(null, posts.map(function (p) { return +p.date; }))) / 864e5) : null;
      var items = []; if (last != null && last >= 4) items.push('No post on ' + pn() + ' in ' + last + ' days'); if (b.er.diff < -.05) items.push('Engagement rate down ' + Math.abs(b.er.diff).toFixed(2) + ' pts'); if (b.sent.diff < -1.5) items.push('Net sentiment down ' + Math.abs(b.sent.diff).toFixed(1) + ' pts'); items.push('Post inside your best window (Sat–Sun, 8–10 PM)');
      return { text: 'What I would look at first on your own channel:<ul style="margin:8px 0 0 18px">' + items.slice(0, 4).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>', src: 'Brand Dashboard · needs attention' };
    }
    return { text: 'On <b>' + pn() + '</b>, ' + esc(D.brand.name) + ' earned <b>' + F.n(b.views.value) + '</b> views (' + F.delta(b.views.delta) + ') at a <b>' + F.pct(b.er.value, 2) + '</b> engagement rate, with net sentiment at <b>' + F.pct(b.sent.value, 0) + '</b>. ' + (fm[0] ? fm[0].format + 's lead your mix (' + Math.round(fm[0].share) + '% of views).' : ''), src: 'Brand Dashboard · your channel' };
  }

  function ansCampaigns(t) {
    var P = plat(), mine = D.campaigns.filter(function (c) { return c.platforms.indexOf(P) > -1; });
    var rows = mine.filter(function (c) { return c.status === 'active'; }).map(function (c) { return { c: c, p: Math.round(G.campPacing(c) * 100) }; }).sort(function (a, z) { return a.p - z.p; });
    if (has(t, /creator|roi|return|cost vs/)) {
      var m = {}; mine.forEach(function (c) { c.creators.forEach(function (x) { var o = m[x.id] = m[x.id] || { id: x.id, views: 0, cost: 0 }; o.views += x[P]; o.cost += x.cost * (x[P] / Math.max(x.views, 1)); }); });
      var list = Object.keys(m).map(function (k) { var o = m[k]; o.roi = o.views * 0.22 / Math.max(o.cost, 1); return o; }).filter(function (o) { return o.views > 0; }).sort(function (a, z) { return z.roi - a.roi; }).slice(0, 5);
      return { text: 'Best cost-vs-return on <b>' + pn() + '</b> across your campaigns:', blocks: [block(miniTable(['Creator', 'Views', 'Spend', 'Return'], list.map(function (o) { return [esc(D.cById[o.id].name), F.n(o.views), F.inr(o.cost), o.roi.toFixed(1) + '×']; })))], src: 'Campaign Insights · creator leaderboard' };
    }
    if (has(t, /format|reel|short/)) {
      var f = {}; mine.forEach(function (c) { c.posts.forEach(function (x) { if (x.platform !== P) return; var o = f[x.format] = f[x.format] || { format: x.format, posts: 0, views: 0 }; o.posts++; o.views += x.views; }); });
      var fa = Object.keys(f).map(function (k) { return f[k]; }).sort(function (a, z) { return z.views - a.views; });
      return { text: 'Across campaigns on ' + pn() + ', <b>' + (fa[0] ? fa[0].format : '—') + '</b> delivers the most views.', blocks: [block(miniTable(['Format', 'Posts', 'Views'], fa.map(function (r) { return [r.format, r.posts, F.n(r.views)]; })))], src: 'Campaign Insights · content' };
    }
    if (!rows.length) return { text: 'There are no active campaigns on ' + pn() + ' right now.', src: 'Campaign Insights' };
    return { text: '<b>' + esc(rows[0].c.name) + '</b> is the one to watch — it is at ' + rows[0].p + '% of its views goal. Adding two creators with the lowest cost-per-view should close most of the gap.', blocks: [block(miniTable(['Campaign', 'Views', 'Goal', 'Pacing'], rows.map(function (r) { return [esc(r.c.name), F.n(G.campViews(r.c)), F.n(r.c.goalViews), '<span class="' + (r.p < 85 ? 'neg' : 'pos') + '">' + r.p + '%</span>']; })))], src: 'Campaign Insights · delivery vs plan' };
  }

  function ansCompetitors(t) {
    var cd = D.competitors.filter(function (c) { return c.platforms.indexOf(plat()) > -1; })[0] || D.competitors[0];
    var rows = G.compSov(cd).sort(function (a, z) { return z.sov - a.sov; }), you = rows.filter(function (r) { return r.brand.you; })[0];
    if (has(t, /creator|overlap|sign/)) {
      var rid = {}; cd.brands.slice(1).forEach(function (b) { b.top.forEach(function (x) { rid[x.id] = 1; }); });
      var ov = cd.brands[0].top.filter(function (x) { return rid[x.id]; });
      return { text: ov.length ? '<b>' + ov.length + '</b> of your top creators also appear in rival content in this dashboard: ' + ov.map(function (x) { return esc(D.cById[x.id].name); }).join(', ') + '. Check exclusivity before booking again.' : 'None of your top creators overlap with rivals in this dashboard.', src: 'Competitor Insights · ' + esc(cd.name) };
    }
    return { text: '<b>' + esc(rows[0].brand.name) + '</b> leads share of voice on ' + pn() + ' at ' + F.pct(rows[0].sov) + '. You hold <b>' + F.pct(you.sov) + '</b> (rank #' + (rows.indexOf(you) + 1) + ' of ' + rows.length + ').', blocks: [block(miniTable(['Brand', 'Views', 'SOV'], rows.map(function (r) { return [esc(r.brand.name) + (r.brand.you ? ' <span class="pill accent">you</span>' : ''), F.n(r.views), F.pct(r.sov)]; })))], src: 'Competitor Insights · ' + esc(cd.name) };
  }

  function ansTopics(t) {
    var P = plat(), tp = D.topics.filter(function (x) { return x.platforms.indexOf(P) > -1; })[0] || D.topics[0];
    if (has(t, /who|handle|drive|own/)) {
      var hs = tp.handles.filter(function (h) { return h.platform === P; }).slice(0, 4);
      return { text: 'Handles driving <b>' + esc(tp.name) + '</b> on ' + pn() + ':', blocks: [block(miniTable(['Handle', 'Engagements', 'Posts'], hs.map(function (h) { return ['@' + esc(D.cById[h.id].handle), F.n(h.eng), h.posts]; })))], src: 'Topic Insights · ' + esc(tp.name) };
    }
    if (has(t, /sentiment|positive|negative|feel/)) return { text: 'Sentiment in <b>' + esc(tp.name) + '</b>: ' + tp.sentiment.pos + '% positive, ' + tp.sentiment.neu + '% neutral, ' + tp.sentiment.neg + '% negative.', src: 'Topic Insights · ' + esc(tp.name) };
    if (has(t, /where|city|cities|geo|region/)) return { text: 'Conversation on <b>' + esc(tp.name) + '</b> is strongest in ' + tp.geo.slice(0, 3).map(function (g) { return g.city + ' (' + g.pct + '%)'; }).join(', ') + '.', src: 'Topic Insights · ' + esc(tp.name) };
    var th = tp.themes.slice().sort(function (a, z) { return z.growth - a.growth; }).slice(0, 4);
    return { text: 'Fastest-rising themes in <b>' + esc(tp.name) + '</b>: <b>' + esc(th[0].name) + '</b> (+' + th[0].growth + '%) and <b>' + esc(th[1].name) + '</b> (+' + th[1].growth + '%).', blocks: [block(miniTable(['Theme', 'Growth', 'Positive'], th.map(function (x) { return [esc(x.name), '<span class="pos">+' + x.growth + '%</span>', x.sentiment + '%']; })))], src: 'Topic Insights · ' + esc(tp.name) };
  }

  function ansTrends(t) {
    var td = G.trends.data(G.trends.current()), tr = td.trends;
    var op = tr.filter(function (x) { return x.stage === 'Emerging' || x.stage === 'Accelerating' || x.stage === 'Peak'; }).sort(function (a, z) { return z.score - a.score; }).slice(0, 4);
    var cl = tr.filter(function (x) { return x.stage === 'Decelerating' && x.posts > 100; }).sort(function (a, z) { return z.posts - a.posts; })[0];
    if (has(t, /hook/)) return { text: 'Top hooks in <b>' + esc(td.dash.category) + '</b> on ' + pn() + ': ' + td.playbook.hooks.slice(0, 4).map(function (h) { return '<b>' + esc(h.name) + '</b> (' + h.share + '%)'; }).join(', ') + '.', src: 'Trend Insights · content playbook' };
    if (has(t, /avoid|cool|declin/)) return { text: cl ? 'Avoid <b>' + esc(cl.name) + '</b> — it is cooling (' + cl.wow + '% WoW) with ' + F.full(cl.posts) + ' posts already in market.' : 'Nothing with meaningful volume is cooling right now.', src: 'Trend Insights · momentum' };
    if (has(t, /missing/)) return { text: esc(td.dash.brand) + ' is missing from <b>' + td.missing.length + '</b> live trends. The best to join: ' + td.missing.slice(0, 3).map(function (x) { return '<b>' + esc(x.name) + '</b> (score ' + x.score + ')'; }).join(', ') + '.', src: 'Trend Insights · brand presence' };
    return { text: 'In <b>' + esc(td.dash.category) + '</b> on ' + pn() + ', the best trends to join are <b>' + esc(op[0].name) + '</b> and <b>' + esc(op[1].name) + '</b>. Lead with the hook “<b>' + esc(td.playbook.hooks[0].name) + '</b>”' + (cl ? ' and avoid “' + esc(cl.name) + '”.' : '.'), blocks: [block(miniTable(['Trend', 'Stage', 'Score', 'Posts'], op.map(function (x) { return [esc(x.name), x.stage, x.score, F.n(x.posts)]; })))], src: 'Trend Insights · ' + esc(td.dash.name) };
  }

  function ansCreators(t) {
    var P = plat(), pool = D.creators.filter(function (c) { return P === 'ig' ? c.ig : c.yt_; });
    var ql = t.match(/skincare|sunscreen|spf|makeup|hair|fragrance|wellness|fashion|grooming/);
    if (ql) { var g = (ql[0] === 'sunscreen' || ql[0] === 'spf') ? 'skincare' : ql[0]; var f = pool.filter(function (c) { return c.genres.join(' ').toLowerCase().indexOf(g) > -1; }); if (f.length) pool = f; }
    var key = has(t, /authentic/) ? 'authenticity' : has(t, /cheap|cpv|per view|lowest/) ? 'cpv' : 'score';
    pool = pool.slice().sort(function (a, z) { return key === 'authenticity' ? z.authenticity - a.authenticity : key === 'cpv' ? a.cpv - z.cpv : (z.roi * z.fit) - (a.roi * a.fit); }).slice(0, 5);
    return { text: 'Top ' + pool.length + ' on ' + pn() + (ql ? ' for ' + ql[0] : '') + ', ranked by ' + (key === 'authenticity' ? 'audience authenticity' : key === 'cpv' ? 'lowest cost per view' : 'brand-fit × return') + ':', blocks: [block(miniTable(['Creator', 'Fit', 'Cost', key === 'authenticity' ? 'Authentic.' : 'Return'], pool.map(function (c) { return ['<b>' + esc(c.name) + '</b>', c.fit, F.inr(c.cost), key === 'authenticity' ? c.authenticity : c.roi + '×']; })))], src: 'Creator Discovery · scoring' };
  }


  /* ---------- LLM Insights ---------- */
  function ansLlm(t) {
    var L = G.llm, R = G.state.range, k = L.kpis('all', R);
    if (has(t, /wrong|inaccura|incorrect|false|accura|mistake|outdated|fix/)) {
      var f = L.flagged();
      return { text: f.length ? '<b>' + f.length + ' inaccurate claims</b> found across AI assistants. The most urgent: ' + esc(f[0].e.name) + ' — ' + esc(f[0].c.claim.charAt(0).toLowerCase() + f[0].c.claim.slice(1)) : 'AI assistants are describing your brand accurately right now.', blocks: f.length ? [block(miniTable(['Assistant', 'Claim', 'Fact'], f.map(function (x) { return [esc(x.e.name), esc(x.c.claim), esc(x.c.fact)]; })))] : [], actions: f.length ? [{ label: 'Set up claim alert', fn: function () { G.alerts.builder({ preset: 'ai_claim' }); } }] : [], src: 'LLM Insights · accuracy' };
    }
    if (has(t, /cite|source|where .* from|reddit|nykaa/)) {
      var sr = L.sources('all').slice(0, 5);
      return { text: 'AI assistants lean most on <b>' + esc(sr[0].name) + '</b> and <b>' + esc(sr[1].name) + '</b>. Seeding accurate content there moves the answers fastest.', blocks: [block(miniTable(['Source', 'Type', 'Cites'], sr.map(function (x) { return [esc(x.name), x.type, x.n]; })))], src: 'LLM Insights · sources' };
    }
    if (has(t, /prompt|absent|missing|not (named|mentioned)|gap/)) {
      var miss = L.prompts.filter(function (p) { return L.engines.filter(function (e) { return !L.results[p.id][e.id].pos; }).length >= 2; });
      return { text: miss.length ? 'You are missing from most assistants on <b>' + miss.length + '</b> tracked prompts. Start with “' + esc(miss[0].q) + '”.' : 'You appear in answers for every tracked prompt on at least two assistants.', blocks: miss.length ? [block(miniTable(['Prompt', 'Stage'], miss.slice(0, 5).map(function (p) { return [esc(p.q), p.stage]; })))] : [], src: 'LLM Insights · prompt tracker' };
    }
    if (has(t, /compet|rival|\bvs\b|ahead|behind|winning|lead|share/)) {
      var bd = L.brandBoard('all', R);
      return { text: '<b>' + esc(bd[0].brand.name) + '</b> leads AI answers at ' + bd[0].share.toFixed(1) + '%. You hold <b>' + k.share.toFixed(1) + '%</b> (' + (k.shareDelta >= 0 ? '+' : '') + k.shareDelta.toFixed(1) + ' pts vs previous ' + R + ' days).', blocks: [block(miniTable(['Brand', 'Share', 'Change'], bd.map(function (b) { return [esc(b.brand.name) + (b.brand.you ? ' <span class="pill accent">you</span>' : ''), b.share.toFixed(1) + '%', '<span class="' + (b.delta >= 0 ? 'pos' : 'neg') + '">' + (b.delta >= 0 ? '+' : '') + b.delta.toFixed(1) + '</span>']; })))], src: 'LLM Insights · share of answers' };
    }
    if (has(t, /describe|say|sentiment|think|what does/)) {
      var ds = L.descriptions();
      return { text: 'How each assistant describes ' + esc(D.brand.name) + ':', blocks: [block('<ul style="margin-left:16px">' + ds.map(function (d) { return '<li><b>' + esc(d.e.name) + ':</b> ' + esc(d.text) + (d.flagged.length ? ' <span class="pill neg">wrong claim</span>' : '') + '</li>'; }).join('') + '</ul>')], src: 'LLM Insights · descriptions' };
    }
    return { text: 'Across ChatGPT, Gemini, Claude, Perplexity and Google AI Overviews you appear in <b>' + k.share.toFixed(1) + '%</b> of category answers (' + (k.shareDelta >= 0 ? '+' : '') + k.shareDelta.toFixed(1) + ' pts), named in ' + Math.round(k.mention) + '% of tracked prompts. <b>' + k.flagged + '</b> claims need correcting.', blocks: [block(miniTable(['Assistant', 'Share', 'Mention rate', 'Accuracy'], L.engineRows(R).map(function (r) { return [esc(r.e.name), r.k.share.toFixed(1) + '%', Math.round(r.k.mention) + '%', Math.round(r.k.accuracy) + '%']; })))], actions: [go('llm.html', 'Open LLM Insights')], src: 'LLM Insights · overview' };
  }

  /* ---------- Alerts ---------- */
  function ansAlerts(t) {
    var P = plat(), items = G.alerts.inbox().filter(function (e) { return e.platform === P && e.status !== 'ack'; }).sort(function (a, z) { return z.t - a.t; });
    var crit = items.filter(function (e) { return e.sev === 'critical'; });
    var rules = G.alerts.rules().filter(function (r) { return r.on; });
    if (has(t, /set up|create|add|new|tell me when|notify|ping me|whatsapp me|email me|warn me|let me know/)) {
      var pre = has(t, /sentiment/) ? 'sent_drop' : has(t, /rival|competitor/) ? 'rival_sov' : has(t, /trend/) ? 'trend_new' : has(t, /\bai\b|chatgpt|gemini|perplexity/) ? 'ai_share' : has(t, /pacing|campaign/) ? 'pacing' : 'sent_drop';
      return { text: 'Happy to. I have pre-filled the <b>' + esc(D.catById[pre].name) + '</b> alert — you pick the threshold and where it lands (email, WhatsApp, Slack).', actions: [{ label: 'Set up ' + D.catById[pre].name, fn: function () { G.alerts.builder({ preset: pre }); } }, go('alerts.html#tab=catalogue', 'Browse all ' + D.catalog.length + ' alerts')], src: 'Alerts · catalogue' };
    }
    return { text: items.length ? 'You have <b>' + items.length + '</b> open alerts on ' + pn() + ' (' + crit.length + ' critical), with ' + rules.length + ' alert rules running.' : 'All clear on ' + pn() + ' — no open alerts. ' + rules.length + ' rules are watching.', blocks: items.length ? [block(miniTable(['Severity', 'Alert', 'When'], items.slice(0, 5).map(function (e) { return ['<span class="pill ' + e.sev + '">' + e.sev + '</span>', esc(e.title), F.ago(e.t)]; })))] : [], actions: [go('alerts.html', 'Open Alerts'), { label: 'New alert', fn: function () { G.alerts.builder({}); } }], src: 'Alerts · inbox' };
  }

  /* ---------- Reports: parse a request, build a preview, hand off to the exporter ---------- */
  var REPORT_RE = /report|export|pdf|ppt|powerpoint|csv|deck|one-?pager|brief\b|teardown|wrap-?up|write up|generate .*(summary|doc)|prepare .*(summary|doc)/;
  function parseReport(t) {
    var tpl = has(t, /competitor|rival|teardown|share of voice/) ? 'competitor' : has(t, /campaign|wrap-?up/) ? 'campaign' : has(t, /\btrend/) ? 'trends' : has(t, /shortlist|creator/) ? 'creators' : has(t, /\bai\b|llm|chatgpt|gemini|perplexity/) ? 'llm' : has(t, /\btopic/) ? 'topic' : has(t, /exec|ceo|leadership|one-?pager/) ? 'exec' : has(t, /pulse|weekly|week/) ? 'pulse' : 'exec';
    var pl = has(t, /youtube|\byt\b|shorts/) ? 'yt' : has(t, /instagram|\big\b|reels/) ? 'ig' : plat();
    var m = t.match(/(\d+)\s*(day|d\b)/), rg = m ? +m[1] : has(t, /quarter|90/) ? 90 : has(t, /month|30/) ? 30 : has(t, /week|7/) ? 7 : G.state.range;
    rg = [7, 30, 90].reduce(function (b, v) { return Math.abs(v - rg) < Math.abs(b - rg) ? v : b; }, 30);
    return { template: tpl, platform: pl, range: rg };
  }
  function reportReply(t) {
    var o = parseReport(t), X = G.exporter, tpl = X.templates[o.template], doc = X.build({ template: o.template, sections: tpl.sections, platform: o.platform, range: o.range, note: '', ctx: {} });
    var id = 'rp' + Math.random().toString(36).slice(2, 7);
    return {
      text: 'Here is your <b>' + esc(tpl.name) + '</b> for <b>' + G.platName(o.platform) + '</b>, last ' + o.range + ' days. It has ' + tpl.sections.length + ' sections: ' + tpl.sections.map(function (sid) { return esc(X.sections[sid].title); }).join(', ') + '.',
      blocks: [block('<iframe class="rp-fr" title="Report preview" sandbox="" srcdoc="' + doc.html.replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '" style="width:100%;height:300px;border:1px solid var(--border);border-radius:10px;background:#fff"></iframe>')],
      actions: [
        { label: 'Open in exporter (PDF · CSV · PPTX)', fn: function () { X.open({ template: o.template, platform: o.platform, range: o.range }); } },
        { label: 'Save as PDF', fn: function () { var w = window.open('', '_blank'); if (!w) { G.toast('Allow pop-ups to save as PDF'); return; } w.document.write(doc.html); w.document.close(); w.focus(); setTimeout(function () { w.print(); }, 300); } }
      ], src: 'Reports · ' + esc(tpl.name), report: o
    };
  }
  function ansReports() {
    var X = G.exporter;
    return { text: 'I can build any of these from a sentence. Try “weekly exec report for YouTube” or “competitor teardown, last 30 days”.', blocks: [block(miniTable(['Report', 'What is in it'], Object.keys(X.templates).map(function (k) { return ['<b>' + esc(X.templates[k].name) + '</b>', esc(X.templates[k].desc)]; })))], actions: [go('miro.html#q=' + encodeURIComponent('Build a weekly exec report'), 'Generate in Miro Chat')], src: 'Reports · templates' };
  }

  /* ---------- cross-dashboard answers (Miro Chat) ---------- */
  function ownersOf(t) {
    var out = OWNERS.filter(function (o) { return o.re.test(t); }).map(function (o) { return o.page; });
    if (out.length > 1 && out.indexOf('creators') > -1 && !has(t, /shortlist|who should|best creators|influencer/)) out = out.filter(function (x) { return x !== 'creators'; });
    return out.slice(0, 3);
  }
  function briefing() {
    var P = plat(), b = { v: G.brandAgg('views'), s: G.brandAgg('sent') };
    var inbox = G.alerts.inbox().filter(function (e) { return e.platform === P && e.status === 'new'; });
    var cd = D.competitors.filter(function (c) { return c.platforms.indexOf(P) > -1; })[0] || D.competitors[0], sov = G.compSov(cd).sort(function (a, z) { return z.sov - a.sov; });
    var you = sov.filter(function (r) { return r.brand.you; })[0], k = G.llm.kpis('all', G.state.range);
    var td = G.trends.data(G.trends.current()), live = td.trends.filter(function (x) { return x.stage === 'Emerging' || x.stage === 'Accelerating'; }).length;
    var camp = D.campaigns.filter(function (c) { return c.status === 'active' && c.platforms.indexOf(P) > -1 && G.campPacing(c) < .85; });
    var rows = [
      ['Brand', 'Views ' + F.delta(b.v.delta) + ', net sentiment ' + F.pct(b.s.value, 0), 'index.html'],
      ['Competitors', 'You hold ' + F.pct(you.sov) + ' share of voice (rank #' + (sov.indexOf(you) + 1) + ' of ' + sov.length + ')', 'competitors.html'],
      ['Campaigns', camp.length ? camp.length + ' campaign' + (camp.length > 1 ? 's' : '') + ' behind plan: ' + camp.map(function (c) { return esc(c.name); }).join(', ') : 'All active campaigns on pace', 'campaigns.html'],
      ['Trends', live + ' emerging or accelerating trends in ' + esc(td.dash.category), 'trends.html'],
      ['AI visibility', k.share.toFixed(1) + '% of AI answers (' + (k.shareDelta >= 0 ? '+' : '') + k.shareDelta.toFixed(1) + ' pts), ' + k.flagged + ' claims to fix', 'llm.html'],
      ['Alerts', inbox.length + ' unread on ' + pn(), 'alerts.html']
    ];
    return { text: 'Here is where you stand across every dashboard on <b>' + pn() + '</b>, last ' + G.state.range + ' days:', blocks: [block(miniTable(['Area', 'What I see'], rows.map(function (r) { return ['<a href="' + r[2] + '"><b>' + r[0] + '</b></a>', r[1]]; })))], actions: [{ label: 'Build an exec report from this', fn: function () { M.askAll('Build a weekly exec report'); } }, go('alerts.html', 'Open Alerts')], src: 'All dashboards' };
  }
  function answerAll(q) {
    var t = q.toLowerCase();
    if (has(t, REPORT_RE) && !has(t, /alert/)) return reportReply(t);
    if (has(t, /alert|notify|notification|ping me|whatsapp me|email me|warn me|tell me when|let me know/)) return ansAlerts(t);
    if (has(t, /overview|everything|status|where do we stand|briefing|catch me up|what changed|what's new|whats new|this week|health check|summary/) && !ownersOf(t).length) return briefing();
    var owners = ownersOf(t);
    if (!owners.length) return ANSWERERS.brand(t);
    if (owners.length === 1) return ANSWERERS[owners[0]](t);
    var parts = owners.map(function (o) { var a = ANSWERERS[o](t); return { o: o, a: a }; });
    return {
      text: 'This touches <b>' + parts.map(function (x) { return PAGES[x.o].name; }).join('</b> and <b>') + '</b>. Here is each view:' + parts.map(function (x) { return '<div style="margin-top:12px"><div class="lbl" style="margin-bottom:4px">' + PAGES[x.o].name + '</div>' + x.a.text + '</div>'; }).join(''),
      blocks: [].concat.apply([], parts.map(function (x) { return x.a.blocks || []; })),
      actions: parts.map(function (x) { return go(PAGES[x.o].href, 'Open ' + PAGES[x.o].name); }).concat([].concat.apply([], parts.map(function (x) { return (x.a.actions || []).slice(0, 1); }))).slice(0, 4),
      src: parts.map(function (x) { return PAGES[x.o].name; }).join(' + ')
    };
  }

  var ANSWERERS = { brand: ansBrand, campaigns: ansCampaigns, competitors: ansCompetitors, topics: ansTopics, trends: ansTrends, creators: ansCreators, llm: ansLlm, alerts: ansAlerts, reports: ansReports };

  function answer(q) {
    var t = q.toLowerCase(), pg = page();
    if (has(t, /alert|notify|notification|ping me|whatsapp me|email me|warn me|tell me when|let me know/)) return ansAlerts(t);
    if (has(t, REPORT_RE)) return reportReply(t);
    var owner = ownerOf(t);
    var creatorsInScope = owner === 'creators' && pg !== 'brand' && pg !== 'llm';   // each dashboard has its own creators
    if (owner && owner !== pg && !creatorsInScope) return crossSell(owner);
    var fn = ANSWERERS[pg];
    return fn ? fn(t) : crossSell('brand');
  }

  /* ---------- UI ---------- */
  function addMsg(role, html, extra) {
    var d = document.createElement('div'); d.className = 'msg ' + role;
    if (role === 'me') d.textContent = html;
    else {
      var id = 'a' + Date.now() + Math.random().toString(36).slice(2, 5);
      d.innerHTML = '<div class="t">' + html + '</div>' + ((extra && extra.blocks) || []).join('') +
        (extra && extra.src ? '<div class="src">Source · ' + esc(extra.src) + '</div>' : '') +
        (extra && extra.actions && extra.actions.length ? '<div class="acts">' + extra.actions.map(function (a, i) { actStore[id + i] = a.fn; return '<button class="btn sm" data-a="' + id + i + '">' + esc(a.label) + '</button>'; }).join('') + '</div>' : '') +
        '<div class="fb"><button title="Helpful" data-fb>👍</button><button title="Not helpful" data-fb>👎</button></div>';
      d.querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { actStore[b.dataset.a](); }; });
      d.querySelectorAll('[data-fb]').forEach(function (b) { b.onclick = function () { G.toast('Thanks — noted'); b.parentNode.remove(); }; });
    }
    msgsEl.appendChild(d); msgsEl.scrollTop = msgsEl.scrollHeight;
    return d;
  }
  function ctxChips() {
    var pg = (window.G5ctx && window.G5ctx.title) || 'Dashboard';
    ctxEl.innerHTML = '<span class="pill accent">' + esc(pg) + '</span><span class="pill">' + G.platName(G.state.platform) + '</span><span class="pill">Answers use this dashboard only</span>';
  }
  function sugg(pg) {
    var s = SUGGEST[pg] || [];
    sugEl.innerHTML = s.map(function (x) { return '<button class="tag" data-q="' + esc(x) + '">' + esc(x) + '</button>'; }).join('');
    sugEl.querySelectorAll('[data-q]').forEach(function (b) { b.onclick = function () { M.ask(b.dataset.q); }; });
  }
  M.open = function () { root.classList.add('open'); G.$('.merlin-fab').style.display = 'none'; ctxChips(); setTimeout(function () { input.focus(); }, 50); };
  M.answer = function (q, o) { return o && o.scope === 'all' ? answerAll(q) : answer(q); };
  M.askAll = function (q) { location.href = 'miro.html#q=' + encodeURIComponent(q); };
  M.PAGES = PAGES; M.SUGGEST = SUGGEST; M.block = block; M.miniTable = miniTable;
  /* building blocks for the Miro Chat engine (assets/miro-engine.js) */
  M.core = { ANSWERERS: ANSWERERS, ansAlerts: ansAlerts, ansLlm: ansLlm, briefing: briefing, block: block, miniTable: miniTable, go: go, has: has, PAGES: PAGES, SUGGEST: SUGGEST };
  M.close = function () { root.classList.remove('open'); G.$('.merlin-fab').style.display = ''; };
  M.ask = function (q) {
    if (!root) return M.askAll(q);
    M.open(); if (!q || busy) return;
    lastQ = q; addMsg('me', q); busy = true;
    var ty = document.createElement('div'); ty.className = 'msg ai'; ty.innerHTML = '<div class="t muted">MIRO AI is analysing your data…</div>'; msgsEl.appendChild(ty); msgsEl.scrollTop = msgsEl.scrollHeight;
    setTimeout(function () {
      ty.remove(); var a; try { a = answer(q); } catch (e) { a = { text: 'Something went wrong while analysing that. Try rephrasing your question.' }; }
      addMsg('ai', a.text, a); busy = false;
    }, 650);
  };
  function noticed(pg) {
    var P = plat(), n = pn();
    try {
      if (pg === 'brand') { var b = { v: G.brandAgg('views'), s: G.brandAgg('sent') }; return ['Views on ' + n + ' are ' + F.delta(b.v.delta) + ' vs the previous period', 'Net sentiment is ' + F.pct(b.s.value, 0)]; }
      if (pg === 'campaigns') { var mine = D.campaigns.filter(function (c) { return c.status === 'active' && c.platforms.indexOf(P) > -1; }); var bh = mine.filter(function (c) { return G.campPacing(c) < .85; }); return [mine.length + ' active campaigns on ' + n, bh.length + ' behind plan']; }
      if (pg === 'competitors') { var cd = D.competitors.filter(function (c) { return c.platforms.indexOf(P) > -1; })[0] || D.competitors[0]; var r = G.compSov(cd).sort(function (a, z) { return z.sov - a.sov; }); return ['Leader on ' + n + ': ' + r[0].brand.name + ' (' + F.pct(r[0].sov) + ')']; }
      if (pg === 'topics') { var t = D.topics.filter(function (x) { return x.platforms.indexOf(P) > -1; })[0]; return t ? ['“' + t.name + '” is your first tracked topic on ' + n] : []; }
      if (pg === 'trends') { var td = G.trends.data(G.trends.current()); return [td.trends.filter(function (x) { return x.stage === 'Emerging' || x.stage === 'Accelerating'; }).length + ' emerging or accelerating trends in ' + td.dash.category]; }
      if (pg === 'creators') return [D.creators.filter(function (c) { return P === 'ig' ? c.ig : c.yt_; }).length + ' creators available on ' + n];
    } catch (e) { }
    return [];
  }
  M.init = function (cfg) {
    if (root || cfg.page === 'miro') return;
    var fab = document.createElement('button'); fab.className = 'merlin-fab'; fab.innerHTML = G.ico('spark') + 'Ask MIRO AI'; fab.onclick = M.open; fab.setAttribute('aria-label', 'Ask MIRO AI');
    root = document.createElement('section'); root.className = 'merlin'; root.setAttribute('aria-label', 'MIRO AI assistant');
    root.innerHTML = '<div class="merlin-h"><div class="orb">' + G.ico('spark') + '</div><div style="flex:1"><b>MIRO AI</b><small>Your brand intelligence copilot</small></div><button class="iconbtn" data-miro title="Open in Miro Chat — answers across all dashboards">↗</button><button class="iconbtn" data-big title="Expand">⤢</button><button class="iconbtn" data-x aria-label="Close">' + G.ico('x') + '</button></div><div class="merlin-ctx"></div><div class="merlin-msgs"></div><div class="merlin-sug"></div><form class="merlin-in"><input placeholder="Ask about this dashboard…" aria-label="Ask MIRO AI"><button class="btn primary" type="submit" aria-label="Send">' + G.ico('send') + '</button></form>';
    document.body.appendChild(fab); document.body.appendChild(root);
    msgsEl = G.$('.merlin-msgs', root); ctxEl = G.$('.merlin-ctx', root); sugEl = G.$('.merlin-sug', root); input = G.$('input', root);
    G.$('[data-x]', root).onclick = M.close;
    G.$('[data-miro]', root).onclick = function () { location.href = 'miro.html' + (lastQ ? '#q=' + encodeURIComponent(lastQ) : ''); };
    G.$('[data-big]', root).onclick = function () { root.classList.toggle('big'); };
    G.$('form', root).onsubmit = function (e) { e.preventDefault(); var v = input.value.trim(); input.value = ''; if (v) M.ask(v); };
    sugg(cfg.page);
    G.on(ctxChips);
    var nt = noticed(cfg.page);
    addMsg('ai', 'Hi, I’m <b>MIRO AI</b>. I answer from <b>this dashboard’s data only</b> — each dashboard keeps its own data, so for anything that lives elsewhere I’ll point you to the right place.' + (nt.length ? ' Here’s what I see:' : ''),
      { blocks: nt.length ? [block('<ul style="margin-left:16px">' + nt.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>')] : [], actions: SUGGEST[cfg.page] && SUGGEST[cfg.page][0] ? [{ label: SUGGEST[cfg.page][0], fn: function () { M.ask(SUGGEST[cfg.page][0]); } }] : [] });
    document.addEventListener('keydown', function (e) { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); M.open(); } });
  };
})(window.G5 = window.G5 || {});
