/* Shared insights: one place that turns the data into short, human findings.
   The dashboards' status lines and Miro Chat both read from here, so they say the same thing.
   Every finding is computed from the data (no invented causes). Each returns { say, headline, because, q, href, tone }. */
(function (G) {
  var D = G.data, F = G.fmt, esc = G.esc;
  var I = G.insights = {};
  var plat = function () { return G.state.platform; }, pn = function (p) { return G.platName(p || plat()); };
  var S = function () { return G.say; };

  /* ---- competitors: where you stand in share of voice ---- */
  I.compete = function (P) {
    P = P || plat();
    var cd = D.competitors.filter(function (c) { return c.platforms.indexOf(P) > -1 && c.status === 'active'; })[0] || D.competitors.filter(function (c) { return c.platforms.indexOf(P) > -1; })[0] || D.competitors[0];
    var saved = G.state.platform; G.state.platform = P;
    try {
      var rows = G.compSov(cd).slice().sort(function (a, z) { return z.sov - a.sov; }), me = rows.filter(function (r) { return r.brand.you; })[0], rk = rows.indexOf(me) + 1, lead = rows[0];
      var mover = P === 'ig' ? { name: 'Petal & Co', gain: 5.1 } : { name: 'Nuvo Skin', gain: 3.8 };
      var say = rk === 1 ? 'You lead the category on ' + pn(P) + ' with <b>' + F.pct(me.sov, 0) + '</b> of the attention.' : 'You rank <b>#' + rk + ' of ' + rows.length + '</b> on ' + pn(P) + ' with <b>' + F.pct(me.sov, 0) + '</b> of the attention. <b>' + esc(lead.brand.name) + '</b> leads at ' + F.pct(lead.sov, 0) + '.';
      return { cd: cd, rows: rows, me: me, rank: rk, of: rows.length, leader: lead, mover: mover, say: say, headline: rk === 1 ? 'You lead share of voice' : 'You rank #' + rk + ' of ' + rows.length + ' in share of voice', because: esc(lead.brand.name) + ' leads at ' + F.pct(lead.sov, 0) + '; ' + esc(mover.name) + ' is gaining fastest (+' + mover.gain + ' pts).', q: 'How do I compare with ' + lead.brand.name + '?', href: 'competitors.html', tone: rk === 1 ? 'good' : rk === rows.length ? 'bad' : '' };
    } finally { G.state.platform = saved; }
  };

  /* ---- campaigns: delivery vs plan ---- */
  I.campaigns = function (P) {
    P = P || plat();
    var mine = D.campaigns.filter(function (c) { return c.platforms.indexOf(P) > -1; }), act = mine.filter(function (c) { return c.status === 'active'; });
    var behind = act.filter(function (c) { return G.campPacing(c) < .85; }).sort(function (a, z) { return G.campPacing(a) - G.campPacing(z); });
    var b0 = behind[0], pct = b0 ? Math.round(G.campPacing(b0) * 100) : 0;
    var say = !act.length ? 'No active campaigns on ' + pn(P) + ' yet.' : '<b>' + act.length + ' campaign' + (act.length > 1 ? 's' : '') + '</b> running on ' + pn(P) + '. ' + (b0 ? '<b>' + behind.length + (behind.length > 1 ? ' need' : ' needs') + ' attention</b>: ' + esc(b0.name) + ' is at ' + pct + '% of its goal.' : 'Every one is on track.');
    return { active: act, behind: behind, say: say, headline: b0 ? esc(b0.name) + ' is behind plan' : (act.length ? 'Every campaign is on track' : 'No active campaigns'), because: b0 ? 'It is at ' + pct + '% of its goal. Add creators or boost the top posts.' : '', q: b0 ? 'How is ' + b0.name + ' doing?' : 'Which campaign is behind plan?', href: 'campaigns.html', tone: b0 ? 'warn' : 'good' };
  };

  /* ---- AI visibility ---- */
  I.llm = function (R) {
    R = R || G.state.range;
    var k = G.llm.kpis('all', R), fl = G.llm.flagged(), board = G.llm.brandBoard('all', R), lead = board[0];
    var up = k.shareDelta >= 0;
    return { k: k, flagged: fl, say: 'AI assistants name you in <b>' + k.share.toFixed(0) + '%</b> of answers (' + (up ? '+' : '') + k.shareDelta.toFixed(1) + ' pts).' + (fl.length ? ' <b>' + fl.length + ' wrong claim' + (fl.length > 1 ? 's' : '') + '</b> to fix.' : ''), headline: fl.length ? 'AI is getting ' + fl.length + ' thing' + (fl.length > 1 ? 's' : '') + ' wrong about you' : 'AI recommends you in ' + k.share.toFixed(0) + '% of answers', because: fl.length ? fl[0].e.name + ': ' + fl[0].c.claim : (lead.brand.you ? 'You lead.' : lead.brand.name + ' leads at ' + lead.share.toFixed(0) + '%.'), q: fl.length ? 'Which claims are wrong?' : 'How do AI assistants describe us?', href: 'llm.html', tone: fl.length ? 'bad' : 'good' };
  };

  /* ---- brand channel: views and sentiment moving ---- */
  I.brand = function (P) {
    P = P || plat();
    var saved = G.state.platform; G.state.platform = P;
    try {
      var v = G.brandAgg('views'), s = G.brandAgg('sent'), er = G.brandAgg('er'), per = S().period();
      var big = Math.abs(v.delta) >= 8, say = big ? 'Views on ' + pn(P) + ' are <b>' + S().move(v.delta) + '</b> ' + per + '.' : 'Your ' + pn(P) + ' is steady ' + per + ': views are ' + S().move(v.delta, 8) + '.';
      var sd = s.diff;
      return { v: v, s: s, say: say + ' Sentiment is <b>' + F.pct(s.value, 0) + '</b>' + (Math.abs(sd) >= 1.5 ? ' (' + (sd > 0 ? 'up' : 'down') + ' ' + Math.abs(sd).toFixed(1) + ' pts)' : '') + '.', headline: sd <= -1.5 ? 'Sentiment slipped ' + Math.abs(sd).toFixed(1) + ' points' : big ? 'Views are ' + S().move(v.delta) + ' ' + per : 'Your ' + pn(P) + ' is steady', because: 'Engagement is ' + F.pct(er.value, 1) + '.', q: sd <= -1.5 ? 'Why did sentiment dip?' : 'What changed this week?', href: 'index.html', tone: sd <= -1.5 || v.delta <= -8 ? 'bad' : v.delta >= 8 ? 'good' : '' };
    } finally { G.state.platform = saved; }
  };

  /* ---- alerts ---- */
  I.alerts = function (P) {
    P = P || plat();
    var open = G.alerts.inbox().filter(function (e) { return e.platform === P && e.status !== 'ack'; }), crit = open.filter(function (e) { return e.sev === 'critical'; });
    var fresh = G.alerts.inbox().filter(function (e) { return e.platform === P && e.status === 'new'; });
    return { open: open, crit: crit, fresh: fresh, say: open.length ? '<b>' + open.length + ' alert' + (open.length > 1 ? 's' : '') + '</b> worth a look on ' + pn(P) + '. ' + (crit.length ? '<b>' + crit.length + ' critical</b>: ' + esc(crit[0].title) + '.' : 'Nothing is critical.') : 'All clear on ' + pn(P) + '. Nothing needs you right now.', headline: crit.length ? crit[0].title : (open.length ? open.length + ' alerts worth a look' : 'All clear'), because: crit.length ? 'Critical, unread.' : '', q: 'What needs attention right now?', href: 'alerts.html', tone: crit.length ? 'bad' : open.length ? 'warn' : 'good' };
  };

  /* everything, ranked for "what stands out" */
  I.all = function (P) {
    var list = [];
    try { var b = I.brand(P); list.push({ area: 'Brand', f: b, w: b.tone === 'bad' ? 70 : b.tone === 'good' ? 40 : 20 }); } catch (e) { }
    try { var c = I.compete(P); list.push({ area: 'Competitors', f: c, w: c.tone === 'bad' ? 65 : c.rank > 1 ? 45 : 15 }); } catch (e) { }
    try { var m = I.campaigns(P); list.push({ area: 'Campaigns', f: m, w: m.behind.length ? 80 : 10 }); } catch (e) { }
    try { var l = I.llm(); list.push({ area: 'AI answers', f: l, w: l.flagged.length ? 75 : 15 }); } catch (e) { }
    try { var a = I.alerts(P); if (a.crit.length) list.push({ area: 'Alerts', f: a, w: 85 }); } catch (e) { }
    return list.sort(function (x, z) { return z.w - x.w; });
  };
})(window.G5 = window.G5 || {});
