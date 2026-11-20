/* Miro Chat engine: turns a question into a structured answer.
   Pipeline: parse (platform, dates, brands, creators, campaigns, assistants) -> score intents -> pick an answerer ->
   reply { text, blocks, actions, cites, scope, note, suggest, ctx, report }.
   Unmatched questions get an honest "I can't answer that" instead of a guess. Swap `answer()` for a model call to go live. */
(function (G) {
  var D = G.data, F = G.fmt, esc = G.esc, M = G.merlin, C = M.core, L = G.llm, X = G.exporter;
  var block = C.block, miniTable = C.miniTable, go = C.go, has = C.has, PAGES = C.PAGES, A = C.ANSWERERS;
  var E = G.miroEngine = {};

  /* ---------- language helpers ---------- */
  var MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  function lastIdx(t, re) { var m, ix = -1; re.lastIndex = 0; while ((m = re.exec(t))) { ix = m.index; if (!re.global) break; } return ix; }
  function snap(n) { return [7, 30, 90].reduce(function (b, v) { return Math.abs(v - n) < Math.abs(b - n) ? v : b; }, 30); }

  function parse(q) {
    var t = q.toLowerCase().replace(/[’]/g, "'"), p = { t: t, q: q, platform: null, range: null, rangeNote: '', brands: [], creators: [], campaigns: [], engines: [], city: null };
    var iy = lastIdx(t, /youtube|\byt\b|shorts/g), ii = lastIdx(t, /instagram|\big\b|insta\b|reels?/g);
    if (iy >= 0 || ii >= 0) p.platform = iy > ii ? 'yt' : 'ig';
    if (/(instagram|\big\b).{0,12}(and|vs\.?|versus|&|,).{0,12}(youtube|\byt\b)|(youtube|\byt\b).{0,12}(and|vs\.?|versus|&|,).{0,12}(instagram|\big\b)|both platforms/.test(t)) p.platform = 'both';
    /* dates: the data is shown in rolling 7 / 30 / 90 day periods */
    var raw = null, mm, re = /(?:last|past|previous)\s+(\d+)\s*(day|week|month)s?/g;
    while ((mm = re.exec(t))) raw = +mm[1] * ({ day: 1, week: 7, month: 30 }[mm[2]]);
    if (raw == null) {
      if (/last quarter|this quarter|past quarter|quarter/.test(t)) raw = 90;
      else if (/last month|this month|past month|monthly/.test(t)) raw = 30;
      else if (/last week|this week|past week|weekly|yesterday|today|this morning/.test(t)) raw = 7;
      else {
        var mi = -1; MONTHS.forEach(function (m, i) { if (new RegExp('\\b' + m + '\\b').test(t)) mi = i; });
        if (mi >= 0) { var now = D.today, y = now.getFullYear() - (mi > now.getMonth() ? 1 : 0), start = new Date(y, mi, 1); raw = Math.round((now - start) / 864e5) + 1; if (raw > 120) raw = null; }
      }
    }
    if (raw != null) { p.range = snap(raw); if (p.range !== raw) p.rangeNote = 'I can show 7, 30 or 90-day periods, so I used the last ' + p.range + ' days.'; }
    /* brands, campaigns, creators, assistants, cities */
    [['Lumera', /lumera|my brand|our brand/], ['Auréa', /aur[eé]a/], ['Nuvo Skin', /nuvo/], ['Petal & Co', /petal/]].forEach(function (b) { if (b[1].test(t)) p.brands.push(b[0]); });
    D.campaigns.forEach(function (c) { var n = c.name.toLowerCase(), key = n.split(' ').slice(0, 2).join(' '); if (t.indexOf(n) > -1 || t.indexOf(key) > -1) p.campaigns.push(c.id); });
    D.creators.forEach(function (c) { if (t.indexOf(c.name.toLowerCase()) > -1 || t.indexOf(String(c.handle).toLowerCase()) > -1) p.creators.push(c.id); });
    [['gpt', /chatgpt|\bgpt\b|openai/], ['gem', /gemini/], ['cld', /\bclaude\b|anthropic/], ['ppx', /perplexity/], ['gao', /ai overviews?|google overview|google ai/]].forEach(function (e) { if (e[1].test(t)) p.engines.push(e[0]); });
    var cities = {}; D.creators.forEach(function (c) { cities[c.city] = 1; }); Object.keys(cities).forEach(function (c) { if (new RegExp('\\b' + c.toLowerCase() + '\\b').test(t)) p.city = c; });
    return p;
  }

  /* find a glossary metric mentioned in the text (longest label wins) */
  function metricIn(t) {
    var best = null, bl = 0;
    Object.keys(G.metrics).forEach(function (k) {
      G.metrics[k].labels.concat([G.metrics[k].name.toLowerCase()]).forEach(function (l) {
        if (l.length < 3 || l.length <= bl) return;
        var ok = l.length <= 4 ? new RegExp('\\b' + l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(t) : t.indexOf(l) > -1;
        if (ok) { best = k; bl = l.length; }
      });
    });
    return best;
  }

  /* ---------- intents ---------- */
  var DOMAIN = { rival: 1, llm: 1, trends: 1, topics: 1, campaigns: 1, campaign_detail: 1, creators: 1, creator_detail: 1, creator_find: 1, rebook: 1, brand: 1 };
  function score(p, ctx) {
    var t = p.t, s = {}, add = function (k, v) { s[k] = (s[k] || 0) + v; };
    if (/what can you (do|help)|how (do|can) i use|what (should|can) i ask|\bhelp\b|capabilit|what do you do|who are you|what are you/.test(t)) add('help', 10);
    if (/^(hi|hello|hey|hola|namaste|good (morning|afternoon|evening)|thanks|thank you|thx|cool|great|nice|ok|okay|bye)\b[\s!.?,]*(miro)?[\s!.?]*$/.test(t) || /how are you/.test(t)) add('smalltalk', 10);
    var mk = metricIn(t);
    if (mk && /what('s| is| are| does)|define|meaning|explain|how (is|are|do you|does|do we)|calculat|worked out|measured|stand for/.test(t)) add('glossary', 9);
    if (/\b(delete|remove|cancel|turn off|disable|pause|stop|unsubscribe|wipe|clear|edit|change)\b.*\b(alerts?|campaigns?|dashboards?|account|data|reports?|schedules?|history|creators?)\b/.test(t) && !/report.*(without|exclude)/.test(t)) add('destructive', 9);
    if (/report|one-?pager|\bdeck\b|brief\b|teardown|wrap-?up|\bpdf\b|power ?point|\bppt\b|\bcsv\b|export|write ?up|presentation|slides?\b/.test(t)) add('report', 9);
    if (/(alert|notify|ping|warn|whatsapp|email|text) me|tell me (when|if)|set up .*alert|create .*alert|new alert|let me know (when|if)|alert (me|us|when|if)/.test(t) && !/report|pdf/.test(t)) add('alert_create', 9);
    if (/\balerts?\b|notifications?/.test(t)) add('alert_status', 4);
    if (/chart|graph|plot|visuali[sz]|over time|trend line|by week|per week|day by day|daily|line of|bar of/.test(t)) add('chart', 7);
    if (/forecast|predict|projection|projected|will (we|i|it|my)\b.*(be|reach|get|hit)|next (month|quarter|week|year)|expected|going to (be|reach|get)/.test(t)) add('forecast', 7);
    if (/should (i|we)\b.*(increase|reduce|cut|raise|spend|invest|stop|pause|hire|\bbook\b|\bbuy\b|boost|drop|continue)|worth (it|investing|the money)|is it (good|smart|wise) to/.test(t)) add('advice', 8);
    if (/\b(draft|write|compose|brainstorm|come up with|generate|create|make)\b.*\b(caption|captions|post|posts|copy|script|tweet|bio|slogan|tagline|email|ideas?|hashtags?|content|image|video)\b/.test(t) && !/report|brief|pdf|chart|alert|deck|summary/.test(t)) add('unsupported', 9);
    if (/rebook|re-book|work with again|renew|keep working|use again|best[- ]performing creators?|which creators? (should|to|worked|performed|did)/.test(t)) add('rebook', 8);
    if (/(find|recommend|shortlist|top|best|who (should|can)|suggest|looking for).*(creators?|influencers?)|(creators?|influencers?).*(in|from|for) /.test(t)) add('creator_find', 5);
    if (p.city) add('creator_find', 3);
    if (p.creators.length) add('creator_detail', 8);
    if (p.campaigns.length) add('campaign_detail', 8);
    if (/(spend|spent|budget|cost|cpv|cost per|orders|roi|return|paid)\b/.test(t) && /campaign/.test(t)) add('campaign_detail', 6);
    var rival = p.brands.filter(function (b) { return b !== 'Lumera'; });
    if (rival.length) add('rival', 8);
    if (/rivals?|competitors?|share of voice|\bsov\b|benchmark|beating|ahead of/.test(t) || (p.platform !== 'both' && /\bvs\.?\b|versus|compare/.test(t))) add('rival', 5);
    if (p.engines.length) add('llm', 8);
    if (/\bai\b|\bllm\b|assistants?|ai answers|ai search/.test(t)) add('llm', 6);
    if (/\btrends?\b|\bhooks?\b|audio|emerging|accelerat|playbook|opportunit|should we join/.test(t)) add('trends', 6);
    if (/\btopics?\b|\bthemes?\b|conversation|k-beauty|kbeauty/.test(t)) add('topics', 6);
    if (/campaigns?|pacing|behind plan|goal|diwali|glow serum|wrap-?up/.test(t)) add('campaigns', 5);
    if (/creators?|influencers?|shortlist/.test(t)) add('creators', 4);
    if (/health/.test(t) && /brand|my|our|score|good|okay|doing/.test(t)) add('health', 8);
    if (/overview|everything|where do we stand|catch me up|what changed|what's new|whats new|this week|status|health check|how are we doing|how('s| is) (my|our) (brand|business)|needs? (my |our )?attention|urgent|priorit|what should (i|we) (look at|focus|do)|right now/.test(t)) add('briefing', 6);
    if (/view|engag|sentiment|reach|follower|subscriber|\bposts?\b|reels?|shorts?|videos?|audience|best time|format|growth|channel|performance|performing|\bwhy\b|dip|drop|city|cities|gender|age\b/.test(t)) add('brand', 3);
    if (p.platform && /how|doing|going|perform|look|status/.test(t)) add('brand', 4);
    /* follow-up context nudges the same topic */
    if (ctx && ctx.last && ctx.last.intent && s[ctx.last.intent] != null) add(ctx.last.intent, 2);
    return { s: s, metric: mk };
  }

  /* ---------- scope: run an answerer under a temporary platform / range ---------- */
  function withScope(p, fn) {
    var keep = { platform: G.state.platform, range: G.state.range };
    if (p.platform === 'ig' || p.platform === 'yt') G.state.platform = p.platform;
    if (p.range) G.state.range = p.range;
    var scope = { platform: G.state.platform, range: G.state.range };
    try { var r = fn(); if (r) r.scope = r.scope || scope; return r; } finally { G.state.platform = keep.platform; G.state.range = keep.range; }
  }
  function both(p, fn) {
    if (p.platform !== 'both') return withScope(p, fn);
    var parts = ['ig', 'yt'].map(function (pl) { return { pl: pl, r: withScope(Object.assign({}, p, { platform: pl }), fn) }; });
    return {
      text: parts.map(function (x) { return '<div style="margin-top:6px"><div class="lbl" style="margin-bottom:3px">' + G.platName(x.pl) + '</div>' + x.r.text + '</div>'; }).join(''),
      blocks: [].concat.apply([], parts.map(function (x) { return x.r.blocks || []; })), actions: parts[0].r.actions, src: parts[0].r.src, scope: { platform: 'both', range: parts[0].r.scope.range }
    };
  }

  var plat = function () { return G.state.platform; }, pn = function () { return G.platName(plat()); };
  var series = function (key) { var a = G.brandAgg(key); return a.series || []; };
  var labelsFor = function (n) { return D.days.slice(-n).map(function (d) { return F.dy(d); }); };


  /* ---------- small visuals used in answers ---------- */
  function vcards(list) {
    return block('<div class="vz-cards">' + list.map(function (x) { return '<a class="vz-card ' + (x.tone || '') + '" href="' + x.href + '"><span class="dot"></span><div class="ar">' + esc(x.area) + '</div><div class="hd">' + x.head + '</div>' + (x.why ? '<div class="wy">' + x.why + '</div>' : '') + '</a>'; }).join('') + '</div>');
  }
  function meter(pct, tone, label) { return '<div class="vz-meter"><div class="tr"><i class="' + (tone || '') + '" style="width:' + Math.max(2, Math.min(100, pct)) + '%"></i></div><span>' + label + '</span></div>'; }
  function vstats(items) { return block('<div class="vz-stats">' + items.map(function (x) { return '<div><b>' + x[1] + '</b><span>' + x[0] + '</span></div>'; }).join('') + '</div>'); }
  function vcap(title, html) { return block('<div class="vz-cap">' + esc(title) + '</div>' + html); }

  /* ---------- answerers ---------- */
  function ansHelp() {
    var caps = [['chat', 'Answer questions', 'Why did sentiment dip? Which campaign is behind?'], ['swap', 'Compare', 'How do I compare with Auréa? Who leads AI answers?'], ['file', 'Build reports', 'Weekly exec report for YouTube, with share of voice'], ['chart', 'Draw charts', 'Chart my views by week'], ['bell', 'Set up alerts', 'Alert me if sentiment drops 5 points'], ['spark', 'Explain metrics', 'What is share of voice?']];
    return { text: 'I’m <b>Miro</b>. I read every dashboard and tell you what stands out. Here is what I can do:', blocks: [block('<div class="vz-caps">' + caps.map(function (c) { return '<div class="vz-cap2"><i>' + G.ico(c[0]) + '</i><b>' + c[1] + '</b><span>' + c[2] + '</span></div>'; }).join('') + '</div>'), block('<div class="muted" style="font-size:12.5px">I can’t change or delete anything, give budget advice, write captions, or answer outside your dashboards.</div>')],
      suggest: ['What changed this week across everything?', 'Build a weekly exec report', 'What is share of voice?', 'Chart my views by week'], src: 'Miro Chat' };
  }
  function ansSmall(p) {
    return /thank|thx|cool|great|nice|bye|^ok/.test(p.t) ? { text: 'Anytime. Ask me anything else about your dashboards, or say “build a report”.', suggest: ['What changed this week across everything?', 'Build a weekly exec report'], src: 'Miro Chat' }
      : { text: 'Hi, I’m <b>Miro</b>. Ask about your brand, campaigns, rivals, trends or AI visibility, or tell me to build a report.', suggest: ['What changed this week across everything?', 'Build a weekly exec report', 'What can you do?'], src: 'Miro Chat' };
  }
  function ansUnknown(p) {
    return { text: 'I can’t answer that from your dashboards. I only work with your Brand, Campaign, Competitor, Topic, Trend, Creator, LLM Insights and Alerts data, and I can build reports.', suggest: ['What can you do?', 'What changed this week across everything?', 'Build a weekly exec report'], src: 'Miro Chat', unknown: true };
  }
  function ansUnsupported(p) {
    return { text: 'I can’t write or create content such as captions, scripts or posts. I analyse how your content is performing. I can show what is working so you can brief a creator or your team.', blocks: [], actions: [go('trends.html', 'See the content playbook')], suggest: ['Which format is working best?', 'What trends should we join?', 'Which hook should we use?'], src: 'Miro Chat' };
  }
  function ansDestructive(p) {
    var t = p.t, pg = /alert/.test(t) ? ['alerts.html', 'Alerts'] : /campaign/.test(t) ? ['campaigns.html', 'Campaign Insights'] : /report|schedule/.test(t) ? ['reports.html', 'Reports'] : /creator/.test(t) ? ['creators.html', 'Creator Discovery'] : ['index.html', 'Brand Dashboard'];
    return { text: 'I can’t delete or change anything from chat. I read your data, build reports and open the alert setup for you to confirm. You can make that change yourself in <b>' + pg[1] + '</b>.', actions: [go(pg[0], 'Open ' + pg[1])], src: 'Miro Chat', suggest: ['What needs attention right now?'] };
  }
  function ansGlossary(p, sc) {
    var m = G.metrics[sc.metric];
    return { text: '<b>' + esc(m.name) + '</b> is ' + esc(m.def.charAt(0).toLowerCase() + m.def.slice(1)), blocks: [block('<div class="vz-def"><div><span>How we work it out</span>' + esc(m.calc) + '</div><div><span>Example</span>' + esc(m.ex) + '</div></div>')], cites: [{ label: 'Metric glossary', href: '../glossary.html' }], src: 'Metric glossary', suggest: ['Chart my views by week', 'What changed this week across everything?'] };
  }
  function ansHealth(p) {
    var b = { v: G.brandAgg('views'), s: G.brandAgg('sent'), e: G.brandAgg('er') }, m = G.metrics.health;
    var s = b.s.value;
    return { text: 'Your brand health score is on the Brand Dashboard. The three things behind it right now on <b>' + pn() + '</b>: net sentiment is <b>' + F.pct(s, 0) + '</b> (' + (s >= 60 ? 'above' : 'below') + ' the 60 mark that helps the score), views moved <b>' + F.delta(b.v.delta) + '</b>, and engagement rate moved <b>' + (b.e.diff >= 0 ? '+' : '') + b.e.diff.toFixed(2) + ' pts</b>.', blocks: [block('<div class="muted" style="font-size:12.5px"><b>How it works:</b> ' + esc(m.calc) + '</div>')], actions: [go('index.html', 'See the health score')], src: 'Brand Dashboard · health', suggest: ['Why did sentiment dip?', 'Chart my views by week'] };
  }

  /* rival / brand comparison across dashboards */
  function ansRival(p) {
    var P = plat(), R = G.state.range, cd = D.competitors.filter(function (c) { return c.platforms.indexOf(P) > -1; })[0] || D.competitors[0];
    var rows = G.compSov(cd), pick = function (n) { return rows.filter(function (r) { return r.brand.name === n; })[0]; };
    var names = ['Lumera'].concat(p.brands.filter(function (b) { return b !== 'Lumera'; }));
    var data = names.map(function (n) { var r = pick(n); return r ? { n: n, r: r, ai: L.share('all', n, R), fol: r.brand[P] } : null; }).filter(Boolean);
    if (data.length < 2) return A.competitors(p.t);
    var you = data[0], other = data[1], ask = /engag/.test(p.t);
    var tbl = miniTable(['Brand', 'Views', 'Share of voice', 'Followers', 'Share of AI answers'], data.map(function (x) { return [esc(x.n) + (x.n === 'Lumera' ? ' <span class="pill accent">you</span>' : ''), F.n(x.r.views), F.pct(x.r.sov), F.n(x.fol), x.ai.toFixed(1) + '%']; }));
    var bars = G.rank(rows.slice().sort(function (a, z) { return z.sov - a.sov; }).map(function (r) { return { name: r.brand.name, value: r.sov, label: F.pct(r.sov, 0), you: r.brand.name === 'Lumera', color: r.brand.name === 'Lumera' ? 'var(--accent)' : '' }; }));
    var ahead = you.r.sov >= other.r.sov, gap = Math.abs(you.r.sov - other.r.sov).toFixed(1);
    return { text: ahead ? 'You are <b>ahead of ' + esc(other.n) + '</b> on ' + pn() + ' by ' + gap + ' points of attention.' : '<b>' + esc(other.n) + '</b> is ahead of you on ' + pn() + ' by <b>' + gap + ' points</b> of attention.' + (other.ai > you.ai ? ' They also show up more in AI answers (' + other.ai.toFixed(0) + '% vs your ' + you.ai.toFixed(0) + '%).' : ' You show up more in AI answers (' + you.ai.toFixed(0) + '% vs ' + other.ai.toFixed(0) + '%).') + (ask ? ' <span class="muted">Engagement rate per rival is in the Benchmark table on Competitor Insights.</span>' : ''), blocks: [vcap('Share of the attention on ' + pn(), bars), block(tbl)], actions: [go('competitors.html', 'Open Competitor Insights'), go('llm.html', 'Open LLM Insights')], cites: [{ label: 'Competitor Insights', href: 'competitors.html' }, { label: 'LLM Insights', href: 'llm.html' }], src: 'Competitor Insights + LLM Insights', suggest: ['Which rival is growing fastest?', 'Where are we behind rivals?'] };
  }

  function campaignStats(c) {
    var spend = c.creators.reduce(function (s, x) { return s + x.cost; }, 0), views = c.posts.reduce(function (s, x) { return s + x.views; }, 0);
    var delivered = G.campViews(c), pace = Math.round(G.campPacing(c) * 100);
    var tot = Math.max(1, (new Date(c.end) - new Date(c.start)) / 864e5), el = Math.max(1, Math.min(tot, (D.today - new Date(c.start)) / 864e5));
    return { spend: spend, views: views, delivered: delivered, pace: pace, cpv: views ? spend / views : 0, projected: c.status === 'active' ? views / el * tot : views };
  }
  function ansCampaignDetail(p) {
    var c = D.campaigns.filter(function (x) { return p.campaigns.indexOf(x.id) > -1; })[0];
    if (!c) {
      var act = D.campaigns.filter(function (x) { return x.status === 'active'; });
      var bars = '<div class="vz-bars">' + act.map(function (x) { var s = campaignStats(x), behind = s.pace < 85; return '<div class="r"><span class="nm">' + esc(x.name) + '</span>' + meter(s.pace, behind ? 'warn' : '', s.pace + '%') + '</div>'; }).join('') + '</div>';
      return { text: 'Here is how your <b>' + act.length + ' active campaigns</b> are pacing against their goals:', blocks: [vcap('Delivery vs goal', bars), block(miniTable(['Campaign', 'Spend', 'Views', 'Cost / view', 'Pacing'], act.map(function (x) { var s = campaignStats(x); return [esc(x.name), F.inr(s.spend), F.n(s.views), '₹' + s.cpv.toFixed(3), s.pace + '%']; })))], actions: [go('campaigns.html', 'Open Campaign Insights')], cites: [{ label: 'Campaign Insights', href: 'campaigns.html' }], src: 'Campaign Insights', suggest: ['Which campaign is behind plan?'] };
    }
    if (c.platforms.indexOf(plat()) < 0) G.state.platform = c.platforms[0];
    var s = campaignStats(c), top = c.creators.slice().sort(function (a, z) { return z.roi - a.roi; }).slice(0, 3), behind = s.pace < 85;
    var rows = [['Views delivered (' + G.platName(G.state.platform) + ')', F.n(s.delivered)], ['Views goal', F.n(c.goalViews)], ['Pacing', s.pace + '% of goal'], ['Creator spend', F.inr(s.spend)], ['Cost per view', '₹' + s.cpv.toFixed(3)], ['Status', c.status]];
    if (c.hasBudget) rows.splice(4, 0, ['Budget', F.inr(c.budget)]);
    if (c.links && c.links.orders) rows.push(['Orders from creator links', F.n(c.links.orders)]);
    return { text: '<b>' + esc(c.name) + '</b> is ' + (behind ? '<b>behind plan</b>' : 'on track') + ', at <b>' + s.pace + '%</b> of its goal. Creators have cost <b>' + F.inr(s.spend) + '</b> so far.', blocks: [vcap('Delivery vs goal', meter(s.pace, behind ? 'warn' : '', s.pace + '%')), vstats([['Spend', F.inr(s.spend)], ['Cost per view', '₹' + s.cpv.toFixed(2)], ['Creators', c.creators.length]]), block(miniTable(['', ''], rows)), block('<div class="lbl" style="margin-bottom:6px">Best creators by return</div>' + miniTable(['Creator', 'Views', 'Spend', 'Return'], top.map(function (x) { return [esc(D.cById[x.id].name), F.n(x.views), F.inr(x.cost), x.roi.toFixed(1) + '×']; })))], actions: [go('campaigns.html', 'Open Campaign Insights')], cites: [{ label: 'Campaign Insights', href: 'campaigns.html' }], src: 'Campaign Insights · ' + esc(c.name), suggest: ['Alert me if this campaign falls behind plan', 'Build a campaign wrap-up report'] };
  }
  function ansCreatorDetail(p) {
    var c = D.cById[p.creators[0]];
    return { text: '<b>' + esc(c.name) + '</b> (@' + esc(c.handle) + ') is based in ' + esc(c.city) + ' and posts about ' + esc(c.genres.slice(0, 2).join(' and ')) + '. Brand fit is <b>' + c.fit + '/100</b> and audience authenticity <b>' + c.authenticity + '/100</b>.', blocks: [block(miniTable(['', ''], [['Brand fit', c.fit + '/100'], ['Audience authenticity', c.authenticity + '/100'], ['Estimated cost per post', F.inr(c.cost)], ['Cost per view', '₹' + c.cpv.toFixed(3)], ['Return', c.roi.toFixed(1) + '×'], ['Paid share', c.paidShare + '%'], ['Past collaborations', c.collabs]]))], actions: [{ label: 'Add to shortlist', fn: function () { G.shortlist([c.id], 'Brand advocates'); } }, go('creators.html', 'Open Creator Discovery')], cites: [{ label: 'Creator Discovery', href: 'creators.html' }], src: 'Creator Discovery · ' + esc(c.name), suggest: ['Find similar creators'] };
  }
  function ansCreatorFind(p) {
    var P = plat(), pool = D.creators.filter(function (c) { return P === 'ig' ? c.ig : c.yt_; });
    var g = (p.t.match(/skincare|sunscreen|spf|makeup|hair|fragrance|wellness|fashion|grooming|beauty|lifestyle|travel|food|fitness/) || [])[0];
    if (p.city) { pool = pool.filter(function (c) { return c.city === p.city; }); }
    if (g) { var gg = (g === 'sunscreen' || g === 'spf') ? 'skincare' : g; var f = pool.filter(function (c) { return c.genres.join(' ').toLowerCase().indexOf(gg) > -1; }); if (f.length) pool = f; }
    if (!pool.length) return { text: 'I found no creators' + (p.city ? ' in ' + esc(p.city) : '') + ' on ' + pn() + ' in the current dataset. Try another city or platform.', suggest: ['Best creators for skincare by cost per view'], src: 'Creator Discovery' };
    pool = pool.slice().sort(function (a, z) { return (z.roi * z.fit) - (a.roi * a.fit); }).slice(0, 5);
    var rows = '<div class="vz-people">' + pool.map(function (c) { return '<div class="r">' + G.avatar(c) + '<div class="who"><b>' + esc(c.name) + '</b><small>' + esc(c.city) + ' · ' + F.inr(c.cost) + ' a post · ' + c.roi + '× return</small></div><div class="fit ' + (c.fit >= 80 ? 'hi' : c.fit >= 65 ? 'mid' : 'lo') + '"><b>' + c.fit + '</b><span>fit</span></div></div>'; }).join('') + '</div>';
    return { text: (pool.length === 1 ? 'The top creator' : 'Top ' + pool.length + ' creators') + ' on <b>' + pn() + '</b>' + (p.city ? ' in <b>' + esc(p.city) + '</b>' : '') + (g ? ' for ' + esc(g) : '') + ', ranked by how well they fit your brand and what they return:', blocks: [block(rows)], actions: [{ label: 'Shortlist these ' + pool.length, fn: function () { G.shortlist(pool.map(function (c) { return c.id; }), 'Brand advocates'); } }, go('creators.html', 'Open Creator Discovery')], cites: [{ label: 'Creator Discovery', href: 'creators.html' }], src: 'Creator Discovery · scoring', suggest: ['Build a creator shortlist report'] };
  }
  function ansLlmEngine(p) {
    var R = G.state.range, e = L.engById[p.engines[0]], k = L.kpis(e.id, R), fl = L.flagged().filter(function (x) { return x.e.id === e.id; }), d = L.descriptions().filter(function (x) { return x.e.id === e.id; })[0], src = L.sources(e.id).slice(0, 3);
    return { text: '<b>' + esc(e.name) + '</b> names you in <b>' + Math.round(k.mention) + '%</b> of tracked answers and you hold <b>' + k.share.toFixed(1) + '%</b> of its answers (' + (k.shareDelta >= 0 ? '+' : '') + k.shareDelta.toFixed(1) + ' pts). It describes you as: “' + esc(d.text) + '”', blocks: [vcap('Who ' + esc(e.name) + ' names most', G.rank(L.brandBoard(e.id, R).map(function (b) { return { name: b.brand.name, value: b.share, label: b.share.toFixed(0) + '%', you: b.brand.you, color: b.brand.you ? 'var(--accent)' : '' }; }))), block(miniTable(['', ''], [['Share of answers', k.share.toFixed(1) + '%'], ['Average position', k.pos ? '#' + k.pos.toFixed(1) : '—'], ['Accuracy', Math.round(k.accuracy) + '%'], ['Sources it cites most', src.map(function (s) { return esc(s.name); }).join(', ')]])), fl.length ? block('<div class="lbl" style="margin-bottom:6px">Wrong claims</div>' + miniTable(['Claim', 'Fact'], fl.map(function (x) { return [esc(x.c.claim), esc(x.c.fact)]; }))) : ''].filter(Boolean), actions: [go('llm.html', 'Open LLM Insights')].concat(fl.length ? [{ label: 'Alert me on wrong claims', fn: function () { G.alerts.builder({ preset: 'ai_claim' }); } }] : []), cites: [{ label: 'LLM Insights', href: 'llm.html' }], src: 'LLM Insights · ' + esc(e.name), suggest: ['Who is ahead in AI answers?', 'Which claims are wrong?'] };
  }

  /* chart: views / engagement / sentiment / AI share, optionally by week */
  function ansChart(p) {
    var t = p.t, R = G.state.range, weekly = /week/.test(t), key = /sentiment/.test(t) ? 'sent' : /engag/.test(t) ? 'er' : /ai (answers|share)|share of ai|chatgpt|gemini|claude|perplexity/.test(t) ? 'ai' : 'views';
    var name = { views: 'Views', er: 'Engagement rate', sent: 'Net sentiment', ai: 'Share of AI answers' }[key], data, labels, fmt = key === 'views' ? F.n : function (v) { return v.toFixed(key === 'er' ? 2 : 0) + '%'; };
    if (key === 'ai') { data = L.shareSeries('all', 'Lumera').slice(-R); }
    else { data = series(key).slice(); }
    labels = labelsFor(data.length);
    if (weekly && data.length >= 14) {
      var w = [], wl = []; for (var i = 0; i + 7 <= data.length; i += 7) { var ch = data.slice(i, i + 7); w.push(key === 'views' ? ch.reduce(function (s, v) { return s + v; }, 0) : ch.reduce(function (s, v) { return s + v; }, 0) / ch.length); wl.push(labels[i]); }
      data = w; labels = wl;
    }
    var color = key === 'ai' ? '#F5C400' : G.color(plat());
    var spec = { h: 220, labels: labels, fmt: fmt, tipFmt: fmt, label: name, legend: false, series: [{ name: name, color: color, data: data, fill: !weekly }] };
    var first = data[0], last = data[data.length - 1], chg = first ? (last - first) / Math.abs(first) * 100 : 0;
    return { text: '<b>' + name + '</b> on <b>' + (key === 'ai' ? 'all AI assistants' : pn()) + '</b>, ' + (weekly ? 'by week, ' : 'daily, ') + 'last ' + R + ' days. It went from <b>' + fmt(first) + '</b> to <b>' + fmt(last) + '</b> (' + F.delta(chg) + ').', blocks: [{ type: 'chart', kind: weekly ? 'vbars' : 'line', spec: spec }], cites: [{ label: key === 'ai' ? 'LLM Insights' : 'Brand Dashboard', href: key === 'ai' ? 'llm.html' : 'index.html' }], src: key === 'ai' ? 'LLM Insights' : 'Brand Dashboard · ' + name, suggest: ['Chart my engagement rate by week', 'Build a weekly exec report'] };
  }
  function ansForecast(p) {
    var act = D.campaigns.filter(function (c) { return c.status === 'active' && c.platforms.indexOf(plat()) > -1; });
    var rows = act.map(function (c) { var s = campaignStats(c); return [esc(c.name), F.n(s.views), F.n(Math.round(s.projected)), F.n(c.goalViews)]; });
    return { text: 'I don’t forecast future performance, because I can’t promise what hasn’t happened. What I can show is where your active campaigns land <b>if they keep today’s pace</b>.', blocks: rows.length ? [block(miniTable(['Campaign', 'Views so far', 'At current pace', 'Goal'], rows))] : [], actions: [go('campaigns.html', 'Open Campaign Insights')], cites: [{ label: 'Campaign Insights', href: 'campaigns.html' }], src: 'Campaign Insights · projected views', suggest: ['Chart my views by week'] };
  }
  function ansAdvice(p) {
    var r = A.campaigns('creator roi');
    return { text: 'I can’t decide budgets for you, but here is what the data says about return. Spend tends to pay off most where the return is highest:', blocks: r.blocks || [], actions: [go('campaigns.html', 'Open Campaign Insights')], cites: [{ label: 'Campaign Insights', href: 'campaigns.html' }], src: r.src, suggest: ['Which campaign is behind plan?'] };
  }

  /* ---------- alerts from chat: parse metric + threshold, then hand to the setup form to confirm ---------- */
  var ALERT_MAP = [[/sentiment/, 'sent_drop'], [/claim|inaccura|wrong/, 'ai_claim'], [/\bai\b|chatgpt|gemini|claude|perplexity|ai overview/, 'ai_share'], [/share of voice|\bsov\b|rival.*(surge|gain)/, 'rival_sov'], [/trend/, 'trend_new'], [/pacing|behind plan|campaign/, 'pacing'], [/viral/, 'viral_post'], [/cost per view|cpv/, 'cpv'], [/disclos/, 'disclosure'], [/negative|crisis|spike/, 'neg_spike'], [/engagement/, 'eng_drop'], [/follower|subscriber/, 'sent_drop']];
  var LAST_PRESET = { rival: 'rival_sov', llm: 'ai_share', trends: 'trend_new', campaigns: 'pacing', campaign_detail: 'pacing', brand: 'sent_drop', creators: 'breakout', topics: 'topic_spike', creator_find: 'breakout' };
  function ansAlertCreate(p, ctx) {
    var pre = null; ALERT_MAP.forEach(function (m) { if (!pre && m[0].test(p.t)) pre = m[1]; });
    if (!pre && ctx && ctx.last) pre = LAST_PRESET[ctx.last.intent];
    if (!pre) pre = 'sent_drop';
    var c = D.catById[pre], nm = p.t.match(/(\d+(?:\.\d+)?)\s*(points?|pts|%|percent|x|×|times)?/), val = nm ? +nm[1] : null;
    var ch = /whatsapp/.test(p.t) ? 'WhatsApp' : /slack/.test(p.t) ? 'Slack' : /email|mail/.test(p.t) ? 'email' : null;
    return { text: 'I’ll set up <b>' + esc(c.name) + '</b>: alert when <b>' + esc(c.metric.toLowerCase()) + ' ' + esc(c.cond) + ' ' + (val != null ? val : c.val) + ' ' + esc(c.unit) + '</b>' + (ch ? ', sent by ' + ch : '') + '. Nothing is saved until you confirm in the next step.' + (ch ? ' <span class="muted">Pick ' + ch + ' as the channel there.</span>' : ''), actions: [{ label: 'Review and save alert', fn: function () { G.alerts.builder({ preset: pre, prefillVal: val }); } }, go('alerts.html', 'Open Alerts')], cites: [{ label: 'Alerts', href: 'alerts.html' }], src: 'Alerts · catalogue', suggest: ['What needs attention right now?'] };
  }

  /* ---------- reports: parse a request into sections, scope, title, note, schedule ---------- */
  var SEC_RE = [['summary', /summary|overview of/], ['kpis', /kpis?|headline|key numbers/], ['formats', /formats?|reels? vs|shorts? vs/], ['trend', /views (trend|over time)|trend line/], ['content', /top (content|posts)|best posts/], ['creators', /creators?/], ['campaigns', /campaigns?/], ['sov', /share of voice|\bsov\b/], ['rivals', /rival creators|paid vs organic/], ['topics', /topics?/], ['shortlist', /shortlist/], ['alerts', /alerts?|risks?/], ['recs', /recommend|next steps|actions/], ['ai_search', /\bai\b|chatgpt|gemini|claude|perplexity|ai overview/], ['trend_opps', /trend opportunit|opportunit/], ['trend_playbook', /playbook|hooks?/], ['trend_brand', /brand presence/]];
  function secsIn(t) { var out = []; SEC_RE.forEach(function (s) { if (s[1].test(t)) out.push(s[0]); }); return out; }
  function pickTemplate(t, fallback) {
    return /competitor|rival|teardown|share of voice/.test(t) ? 'competitor' : /campaign|wrap-?up/.test(t) ? 'campaign' : /\btrend/.test(t) ? 'trends' : /shortlist|creator/.test(t) ? 'creators' : /\bai\b|llm|chatgpt|gemini|claude|perplexity|ai overview/.test(t) ? 'llm' : /\btopic/.test(t) ? 'topic' : /exec|ceo|leadership|one-?pager|board/.test(t) ? 'exec' : /pulse|weekly|week/.test(t) ? 'pulse' : (fallback || 'exec');
  }
  function parseReport(p, prev) {
    var t = p.t, r = prev ? JSON.parse(JSON.stringify(prev)) : { template: pickTemplate(t), sections: null, platform: null, range: null, note: '', title: '', to: '', freq: '', channel: 'email' };
    if (!prev || /\b(exec|pulse|competitor|campaign|trend|topic|creator|ai)\b.*\b(report|brief|teardown|wrap)/.test(t) || /(switch|change) to/.test(t)) { var nt = pickTemplate(t, r.template); if (nt !== r.template || !r.sections) { r.template = nt; r.sections = null; } }
    var base = r.sections || X.templates[r.template].sections.slice();
    var adds = [], drops = [];
    var dm = t.match(/(?:without|exclude|excluding|skip|drop|remove|no)\s+([a-z' &-]+?)(?:\s+(?:and|but|for|in|with|last|from|,)|[.,;]|$)/g);
    if (dm) dm.forEach(function (x) { drops = drops.concat(secsIn(x)); });
    var rest = t; if (dm) dm.forEach(function (x) { rest = rest.replace(x, ' '); });
    var listed = secsIn(rest.replace(/\b(weekly|exec|executive|pulse)\b/g, ' '));
    if (/\b(only|just)\b/.test(t) && listed.length) base = listed.slice();
    else if (/\b(add|include|with|plus|also|and a|and an)\b/.test(t) || (prev && listed.length && !/^(make|do)\b/.test(t))) adds = listed.filter(function (s) { return base.indexOf(s) < 0; });
    else if (!prev && listed.length && !/\b(weekly|exec|competitor|campaign|trend|topic|creator|ai)\b/.test(t)) adds = listed;
    var order = Object.keys(X.sections), secs = base.concat(adds).filter(function (s, i, a) { return a.indexOf(s) === i && drops.indexOf(s) < 0 && X.sections[s]; });
    secs.sort(function (a, z) { return order.indexOf(a) - order.indexOf(z); });
    r.sections = secs.length ? secs : base;
    if (p.platform === 'ig' || p.platform === 'yt') r.platform = p.platform; if (!r.platform) r.platform = plat();
    if (p.range) r.range = p.range; if (!r.range) r.range = G.state.range;
    var raw = p.q || t;
    var ti = q2(raw, /(?:called|titled|named|title it)\s+["“]?([^"”]+?)["”]?(?:\s+(?:for|with|last|and)\b|[.,]|$)/i); if (ti) r.title = ti.trim();
    var nt2 = raw.match(/(?:note|message|saying)\s*[:\-]?\s*["“]?(.+?)["”]?$/i); if (nt2 && !/^(to|for)\b/i.test(nt2[1])) r.note = nt2[1].charAt(0).toUpperCase() + nt2[1].slice(1);
    var em = t.match(/[\w.+-]+@[\w-]+\.[\w.]+/); if (em) r.to = em[0]; else if (/\b(ceo|boss|team|manager|cmo|board|leadership)\b/.test(t) && !r.to) r.to = (t.match(/\b(ceo|cmo|board|leadership|team|manager|boss)\b/) || [])[0] || '';
    var fm = t.match(/every\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday|day|week|month|morning)|\b(daily|weekly|monthly)\b(?=.*(send|email|deliver|schedule))|schedule/);
    if (fm && /every|daily|monthly|schedule|send|email/.test(t)) r.freq = fm[1] ? 'Every ' + fm[1].replace('morning', 'day').replace(/^\w/, function (c) { return c.toUpperCase(); }) + ' 9:00' : fm[2] ? ({ daily: 'Every day 9:00', weekly: 'Every Monday 9:00', monthly: 'Every month 1st 9:00' })[fm[2]] : (r.freq || 'Every Monday 9:00');
    if (/whatsapp/.test(t)) r.channel = 'WhatsApp'; else if (/slack/.test(t)) r.channel = 'Slack'; else if (/email|mail|send/.test(t)) r.channel = 'email';
    return r;
  }
  function q2(t, re) { var m = t.match(re); return m ? m[1] : ''; }
  function buildReport(r) {
    var doc = X.build({ template: r.template, title: r.title, sections: r.sections, platform: r.platform, range: r.range, note: r.note, ctx: {} });
    var name = doc.tpl.name, to = r.to;
    var fmt = function (f) { return function () { X.download(f, doc, r.template, r.platform, null); }; };
    var acts = [
      { label: 'Download PDF', fn: fmt('pdf') }, { label: 'CSV', fn: fmt('csv') }, { label: 'PowerPoint', fn: fmt('pptx') },
      { label: 'Edit in exporter', fn: function () { X.open({ template: r.template, sections: r.sections, platform: r.platform, range: r.range, note: r.note, title: r.title }); } },
      { label: 'Save to Reports', fn: function () { X.save({ name: name, template: r.template, sections: r.sections, platform: r.platform, range: r.range, note: r.note, title: r.title }); G.toast('Saved. Find it on the Reports page.'); } }
    ];
    if (r.freq) acts.splice(3, 0, { label: 'Schedule: ' + r.freq + (to ? ' to ' + to : ''), fn: function () { X.schedule({ name: name, freq: r.freq, ch: r.channel, to: to || 'You', plat: r.platform }); } });
    var secNames = r.sections.map(function (s) { return esc(X.sections[s].title); });
    var all = Object.keys(X.sections).filter(function (s) { return r.sections.indexOf(s) < 0; });
    var sug = []; if (all.indexOf('sov') > -1) sug.push('Add share of voice'); if (all.indexOf('ai_search') > -1) sug.push('Add how AI describes us'); sug.push('Make it for ' + (r.platform === 'ig' ? 'YouTube' : 'Instagram')); sug.push('What should I highlight in this?');
    return {
      text: 'Here is your <b>' + esc(name) + '</b> for <b>' + G.platName(r.platform) + '</b>, last ' + r.range + ' days, with ' + r.sections.length + ' sections: ' + secNames.join(', ') + '.' + (r.note ? ' Note to reader: “' + esc(r.note) + '”.' : '') + (to && !r.freq ? ' <span class="muted">To send it to ' + esc(to) + ' on a schedule, say “send it to ' + (/@/.test(to) ? esc(to) : 'name@company.com') + ' every Monday”. Sending is simulated in this demo.</span>' : (to && r.freq ? ' <span class="muted">Ready to schedule to ' + esc(to) + '. Delivery is simulated in this demo.</span>' : '')),
      blocks: [block('<iframe title="Report preview" sandbox="" srcdoc="' + doc.html.replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '" style="width:100%;height:340px;border:1px solid var(--border);border-radius:10px;background:#fff"></iframe>')],
      actions: acts, cites: [{ label: 'Reports', href: 'reports.html' }], src: 'Reports · ' + esc(name), report: r, suggest: sug.slice(0, 4)
    };
  }
  function ansReport(p, ctx) { return buildReport(parseReport(p, null)); }
  function reportFollow(p, ctx) {
    var t = p.t;
    if (/highlight|summari[sz]e|key (points|takeaways)|what should i (say|mention|focus)|talking points/.test(t)) {
      var r = ctx.last.report; var out = withScope({ platform: r.platform, range: r.range }, function () { var s = G.insight.summary(); return { recs: s.recs, text: s.text }; });
      return { text: 'The three things I’d highlight from this report:<ol style="margin:8px 0 0 18px">' + out.recs.slice(0, 3).map(function (x) { return '<li><b>' + esc(x.t) + '.</b> ' + esc(x.d) + '</li>'; }).join('') + '</ol>', report: r, cites: [{ label: 'Reports', href: 'reports.html' }], src: 'Reports · recommended actions', suggest: ['Download as PDF is under the report above'] , scope: { platform: r.platform, range: r.range } };
    }
    return buildReport(parseReport(p, ctx.last.report));
  }

  /* ---------- proactive: what Miro noticed, computed from real data ---------- */
  E.noticed = function () {
    var out = [];
    try { G.insights.all(plat()).slice(0, 4).forEach(function (x) { out.push({ t: x.f.headline, d: x.f.because, q: x.f.q, tone: x.f.tone, area: x.area }); }); } catch (e) { }
    return out;
  };
  /* "where do we stand": insight cards from the shared module */
  E.briefing = function () {
    var list = G.insights.all(plat()).slice(0, 5);
    return { text: 'Here is what stands out on <b>' + pn() + '</b>, most important first:', blocks: [vcards(list.map(function (x) { return { area: x.area, head: x.f.headline, why: x.f.because, tone: x.f.tone, href: x.f.href }; }))], actions: [{ label: 'Build an exec report from this', fn: function () { M.askAll('Build a weekly exec report'); } }], src: 'All dashboards', suggest: ['Which campaign is behind plan?', 'How do I compare with Auréa?', 'Build a weekly exec report'] };
  };

  /* ---------- follow-ups ---------- */
  function isFollowUp(t, top, ctx, p) {
    if (!ctx || !ctx.last) return false;
    var words = t.split(/\s+/).length, tt = t.replace(/\b(this|that) (week|month|quarter|year|morning)\b/g, ' ');
    if (ctx.last.report && /\b(this|that|the|same|my) report\b/.test(t)) return true;
    if (/\b(same|again|instead)\b/.test(tt)) return true;
    if (/\b(it|this|that|those|them|also)\b/.test(tt) && top < 9) return true;
    if (/^(and|also|now|what about|how about|make it|do it|but|only|just|add|include|remove|without|exclude|change|for|in|on|with|switch)\b/.test(t)) return true;
    /* a short fragment like "and Nuvo?" or "for YouTube" only counts when it carries a scope or entity */
    var scoped = p && (p.platform || p.range || p.brands.length || p.campaigns.length || p.creators.length || p.engines.length || p.city);
    return words <= 5 && top < 6 && !!scoped;
  }
  var CITE = [[/Competitor/, 'competitors.html', 'Competitor Insights'], [/Campaign/, 'campaigns.html', 'Campaign Insights'], [/Brand Dashboard|Brand/, 'index.html', 'Brand Dashboard'], [/Topic/, 'topics.html', 'Topic Insights'], [/Trend/, 'trends.html', 'Trend Insights'], [/Creator/, 'creators.html', 'Creator Discovery'], [/LLM/, 'llm.html', 'LLM Insights'], [/Alerts/, 'alerts.html', 'Alerts'], [/Reports/, 'reports.html', 'Reports']];
  function addCites(r) { if (r.cites || !r.src) return; r.cites = []; CITE.forEach(function (c) { if (c[0].test(r.src) && !r.cites.some(function (x) { return x.href === c[1]; })) r.cites.push({ label: c[2], href: c[1] }); }); }

  /* ---------- main ---------- */
  function answer(q, o) {
    o = o || {}; var ctx = o.ctx || null, p = parse(q), sc = score(p, ctx), top = 0, best = null;
    Object.keys(sc.s).forEach(function (k) { if (sc.s[k] > top) { top = sc.s[k]; best = k; } });
    var reply, intent = best;
    var follow = isFollowUp(p.t, top, ctx, p);
    if (follow && ctx.last.report && (!best || best === 'report' || top < 9 || /report|brief/.test(p.t) === false)) {
      var okF = /add|include|remove|without|exclude|only|just|make it|for (youtube|instagram)|last \d+|this (week|month)|title|note|highlight|summari|same|\b(youtube|instagram)\b|every|send|schedule|email|whatsapp|slack|drop|switch|week|month|quarter/.test(p.t);
      if (okF && best !== 'alert_create' && best !== 'glossary' && best !== 'destructive') { reply = reportFollow(p, ctx); intent = 'report'; }
    }
    if (!reply && follow && best !== 'help' && best !== 'smalltalk' && best !== 'glossary' && best !== 'destructive' && (!best || top < 9 || best === ctx.last.intent)) {
      /* merge with the previous question so entities, platform and period carry over */
      var merged = ctx.last.q + ' ' + q, p2 = parse(merged), sc2 = score(p2, ctx), t2 = 0, b2 = null;
      Object.keys(sc2.s).forEach(function (k) { if (sc2.s[k] > t2) { t2 = sc2.s[k]; b2 = k; } });
      if (/alert|notify/.test(p.t) && best === 'alert_create') { /* keep: "set up an alert for this" */ }
      else if (b2 && b2 !== 'report') { p = p2; sc = sc2; best = intent = b2; top = t2; }
    }
    if (!reply) {
      if (top < 3 || !best) { reply = ansUnknown(p); intent = 'unknown'; }
      else if (best === 'help') reply = ansHelp();
      else if (best === 'smalltalk') reply = ansSmall(p);
      else if (best === 'destructive') reply = ansDestructive(p);
      else if (best === 'unsupported') reply = ansUnsupported(p);
      else if (best === 'glossary') reply = ansGlossary(p, sc);
      else if (best === 'report') reply = withScope(p, function () { return ansReport(p, ctx); });
      else if (best === 'alert_create') reply = ansAlertCreate(p, ctx);
      else if (best === 'chart') reply = both(p, function () { return ansChart(p); });
      else if (best === 'forecast') reply = withScope(p, function () { return ansForecast(p); });
      else if (best === 'advice') reply = withScope(p, function () { return ansAdvice(p); });
      else if (best === 'health') reply = withScope(p, function () { return ansHealth(p); });
      else if (best === 'briefing') reply = withScope(p, function () { return E.briefing(); });
      else if (best === 'alert_status') reply = withScope(p, function () { return C.ansAlerts(p.t); });
      else {
        /* domain answers: the best one, plus up to two others that score nearly as high (cross-dashboard) */
        var picks = Object.keys(sc.s).filter(function (k) { return DOMAIN[k] && sc.s[k] >= 5 && sc.s[k] >= top - 2; }).sort(function (a, z) { return sc.s[z] - sc.s[a]; });
        var fns = { rival: ansRival, llm: function (pp) { return pp.engines.length ? ansLlmEngine(pp) : C.ansLlm(pp.t); }, trends: function (pp) { return A.trends(pp.t); }, topics: function (pp) { return A.topics(pp.t); }, campaigns: function (pp) { return A.campaigns(pp.t); }, campaign_detail: ansCampaignDetail, creators: function (pp) { return A.creators(pp.t); }, creator_detail: ansCreatorDetail, creator_find: ansCreatorFind, rebook: function (pp) { return A.campaigns('creator roi ' + pp.t); }, brand: function (pp) { return A.brand(pp.t); } };
        /* a specific entity beats the general topic */
        ['creator_detail', 'campaign_detail', 'rival'].forEach(function (k) { if (picks.indexOf(k) > 0 && sc.s[k] >= 8) { picks.splice(picks.indexOf(k), 1); picks.unshift(k); } });
        if (!picks.length) picks = [best];
        picks = picks.slice(0, 3);
        if (picks.length === 1) reply = both(p, function () { return fns[picks[0]](p); });
        else {
          var parts = picks.map(function (k) { return { k: k, r: both(p, function () { return fns[k](p); }) }; });
          reply = { text: 'This touches <b>' + parts.map(function (x) { return esc(x.r.src.split(' · ')[0]); }).join('</b> and <b>') + '</b>. Here is each view:' + parts.map(function (x) { return '<div style="margin-top:12px"><div class="lbl" style="margin-bottom:4px">' + esc(x.r.src) + '</div>' + x.r.text + '</div>'; }).join(''), blocks: [].concat.apply([], parts.map(function (x) { return x.r.blocks || []; })), actions: [].concat.apply([], parts.map(function (x) { return (x.r.actions || []).slice(0, 1); })).slice(0, 4), src: parts.map(function (x) { return x.r.src; }).join(' + '), scope: parts[0].r.scope };
        }
        intent = picks[0];
      }
    }
    if (p.rangeNote && reply) reply.note = p.rangeNote;
    addCites(reply);
    reply.ctx = { last: { q: follow && !reply.report && ctx && ctx.last && /^and|also|now|what about|how about/.test(p.t) ? ctx.last.q + ' ' + q : q, intent: intent, report: reply.report || null } };
    reply.intent = intent;
    return reply;
  }
  E.answer = answer; E.parse = parse; E.score = score;

  /* Miro Chat uses this engine; the floating copilot on other pages keeps its page-scoped answers */
  var base = M.answer;
  M.answer = function (q, o) { return o && o.scope === 'all' ? answer(q, o) : base(q, o); };
})(window.G5 = window.G5 || {});
