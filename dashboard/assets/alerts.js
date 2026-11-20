/* Alerts: rules, inbox, catalogue, channels, history (delivery is previewed/logged — no real sends) */
(function (G) {
  var D = G.data, F = G.fmt, esc = G.esc;
  var A = G.alerts = {};
  var SEV_ICO = { critical: 'shield', warning: 'bolt', info: 'spark' };

  var defaultRules = ['neg_spike', 'sent_drop', 'rival_sov', 'pacing', 'viral_post', 'disclosure', 'digest_w'].map(function (id, i) {
    var c = D.catById[id];
    return { id: 'r' + i, preset: id, name: c.name, scope: c.scope === 'brand' ? 'Lumera (all)' : c.scope === 'campaign' ? 'All active campaigns' : c.scope === 'competitor' ? 'All competitor dashboards' : 'All topics', platform: 'all', val: c.val, win: c.win, sev: c.sev, ch: c.sev === 'critical' ? ['email', 'whatsapp', 'app'] : ['email', 'app'], mode: 'threshold', cooldown: 6, on: true, recipients: 'You, Brand team' };
  });
  var rules = G.store.get('rules', null) || defaultRules;
  var inbox = (G.store.get('inbox', null) || D.inbox).map(function (e) { return Object.assign({}, e, { t: new Date(e.t) }); });
  var hist = (G.store.get('hist', null) || []).map(function (h) { return Object.assign({}, h, { t: new Date(h.t) }); });
  var chan = G.store.get('chan', { email: ['you@lumera.in', 'brand-team@lumera.in'], whatsapp: '+91 98••• ••210', slack: '#brand-alerts', quiet: true, from: '22:00', to: '08:00', digest: '09:00', bypass: true });
  var save = function () { G.store.set('rules', rules); G.store.set('inbox', inbox); G.store.set('hist', hist.slice(0, 80)); G.store.set('chan', chan); };
  A.rules = function () { return rules; };
  A.inbox = function () { return inbox; };
  A.unread = function () { return inbox.filter(function (e) { return e.status === 'new'; }).length; };
  var refreshBadge = function () { var n = A.unread(); [['navbadge', 'badge'], ['dotn', 'dotn']].forEach(function (x) { var b = document.getElementById(x[0]); if (b) { if (n) b.textContent = n; else b.remove(); } }); };

  /* ---------- previews ---------- */
  A.preview = function (a) {
    var emoji = a.sev === 'critical' ? '🚨' : a.sev === 'warning' ? '⚠️' : 'ℹ️';
    var then = a.then || 'Open the dashboard for details.';
    return '<div class="preview"><div><div class="lbl" style="margin-bottom:8px">Email</div><div class="mail"><div class="mh">Galleri5 · Social Intelligence</div><div class="mb"><div style="font-size:11px;color:#8c887f;margin-bottom:6px;text-transform:uppercase;letter-spacing:.08em">' + esc(a.sev) + ' alert · ' + esc(a.name || '') + '</div><h4>' + esc(a.title) + '</h4><p style="color:#444">' + esc(a.body || '') + '</p><p style="margin-top:10px"><b>What to do next:</b> ' + esc(then) + '</p><span class="cta">Open in dashboard →</span></div></div></div>' +
      '<div><div class="lbl" style="margin-bottom:8px">WhatsApp</div><div class="wa"><div class="bub">' + emoji + ' <b>' + esc(a.title) + '</b><br>' + esc(a.body || '') + '<br><br><i>Next:</i> ' + esc(then) + '<small>' + new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + ' ✓✓</small></div><div class="btns"><div>View dashboard</div><div>Snooze 24h</div><div>Ask Miro why</div></div></div></div></div>';
  };

  /* ---------- builder ---------- */
  A.builder = function (o) {
    o = o || {};
    var existing = o.ruleId ? rules.filter(function (r) { return r.id === o.ruleId; })[0] : null;
    var pid = existing ? existing.preset : (o.preset && D.catById[o.preset] ? o.preset : 'sent_drop');
    var groups = {}; D.catalog.forEach(function (c) { (groups[c.group] = groups[c.group] || []).push(c); });
    var scopes = ['Lumera (all)'].concat(D.campaigns.filter(function (c) { return c.status === 'active'; }).map(function (c) { return 'Campaign: ' + c.name; })).concat(D.competitors.map(function (c) { return 'Competitor: ' + c.name; })).concat(D.topics.map(function (t) { return 'Topic: ' + t.name; }));
    var body = '<div class="row2"><div class="field"><label>Alert type</label><select id="ab-preset">' + Object.keys(groups).map(function (g) { return '<optgroup label="' + g + '">' + groups[g].map(function (c) { return '<option value="' + c.id + '"' + (c.id === pid ? ' selected' : '') + '>' + c.name + '</option>'; }).join('') + '</optgroup>'; }).join('') + '</select></div>' +
      '<div class="field"><label>Applies to</label><select id="ab-scope">' + scopes.map(function (s) { return '<option' + (existing && existing.scope === s ? ' selected' : (!existing && o.scope && s.indexOf(o.scope) > -1 ? ' selected' : '')) + '>' + esc(s) + '</option>'; }).join('') + '</select></div></div>' +
      '<p class="muted" id="ab-desc" style="margin:-4px 0 14px"></p>' +
      '<div class="row2"><div class="field"><label>Platform</label><select id="ab-plat"><option value="ig">Instagram</option><option value="yt">YouTube</option><option value="all">Both (evaluated separately)</option></select></div>' +
      '<div class="field"><label>Severity</label><select id="ab-sev"><option value="info">Info</option><option value="warning">Warning</option><option value="critical">Critical</option></select></div></div>' +
      '<div class="row2"><div class="field"><label>Detection</label><select id="ab-mode"><option value="threshold">Fixed threshold</option><option value="pct">% change vs baseline</option><option value="anomaly">Auto-anomaly (recommended)</option></select></div>' +
      '<div class="field"><label id="ab-vl">Threshold</label><input id="ab-val" type="number" step="any"><div class="hint" id="ab-unit"></div></div></div>' +
      '<div class="row2"><div class="field"><label>Evaluation window</label><select id="ab-win">' + ['1h', '6h', '24h', '48h', '7d', '14d', '30d', 'daily', 'weekly', 'instant'].map(function (w) { return '<option>' + w + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>Cooldown (avoid repeats)</label><select id="ab-cd"><option value="1">1 hour</option><option value="6">6 hours</option><option value="24">24 hours</option><option value="72">3 days</option></select></div></div>' +
      '<div class="field"><label>Send to</label><div class="tags" id="ab-ch">' + [['email', '✉ Email'], ['whatsapp', '◔ WhatsApp'], ['app', '● In-app'], ['slack', '# Slack']].map(function (c) { return '<button type="button" class="tag" data-c="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="field"><label>Recipients</label><input id="ab-rcp" value="' + esc(existing ? existing.recipients : 'You, Brand team') + '"></div>' +
      '<div class="lbl" style="margin:6px 0 8px">Live preview</div><div id="ab-prev"></div>';
    var m = G.modal({ title: existing ? 'Edit alert' : 'Set up alert', size: 'wide', body: body, buttons: [{ label: 'Cancel' }, { label: 'Send test', fn: function () { test(); return false; } }, { label: existing ? 'Save changes' : 'Create alert', cls: 'primary', fn: saveRule }] });
    var $ = function (s) { return m.el.querySelector(s); };
    var chSel = existing ? existing.ch.slice() : ['email', 'whatsapp', 'app'];
    function current() { var c = D.catById[$('#ab-preset').value], val = +$('#ab-val').value; return { c: c, val: val, sev: $('#ab-sev').value }; }
    function fillFromPreset(keep) {
      var c = D.catById[$('#ab-preset').value];
      $('#ab-desc').textContent = c.desc;
      if (!keep) { $('#ab-val').value = c.val; $('#ab-sev').value = c.sev; $('#ab-win').value = c.win; }
      $('#ab-vl').textContent = c.cond;
      $('#ab-unit').textContent = c.metric + ' · ' + c.unit;
      draw();
    }
    function draw() {
      var x = current();
      var title = x.c.name + ' — ' + x.c.metric.toLowerCase() + ' ' + x.c.cond + ' ' + (isFinite(x.val) ? x.val : x.c.val) + ' ' + x.c.unit;
      $('#ab-prev').innerHTML = A.preview({ sev: x.sev, name: x.c.name, title: title.replace(/ — .*/, '') + ' on ' + $('#ab-scope').value.replace(/^.*: /, ''), body: 'Triggered because ' + x.c.metric.toLowerCase() + ' ' + x.c.cond + ' ' + (isFinite(x.val) ? x.val : x.c.val) + ' ' + x.c.unit + ' (' + $('#ab-win').value + ' window).', then: x.c.then });
    }
    function paintCh() { m.el.querySelectorAll('#ab-ch .tag').forEach(function (t) { t.classList.toggle('on', chSel.indexOf(t.dataset.c) > -1); }); }
    m.el.querySelectorAll('#ab-ch .tag').forEach(function (t) { t.onclick = function () { var c = t.dataset.c, i = chSel.indexOf(c); if (i > -1) chSel.splice(i, 1); else chSel.push(c); paintCh(); }; });
    $('#ab-preset').onchange = function () { fillFromPreset(false); };
    ['#ab-scope', '#ab-val', '#ab-sev', '#ab-win'].forEach(function (s) { $(s).oninput = draw; });
    fillFromPreset(!!existing);
    $('#ab-plat').value = G.state.platform;
    if (existing) { $('#ab-val').value = existing.val; $('#ab-sev').value = existing.sev; $('#ab-win').value = existing.win; $('#ab-plat').value = existing.platform; $('#ab-mode').value = existing.mode; $('#ab-cd').value = String(existing.cooldown); draw(); }
    else if (o.prefillVal != null) { $('#ab-val').value = o.prefillVal; draw(); }
    paintCh();
    function test() {
      if (!chSel.length) { G.toast('Pick at least one channel'); return; }
      var x = current(); var dest = chSel.map(function (c) { return c === 'email' ? chan.email[0] : c === 'whatsapp' ? chan.whatsapp : c === 'slack' ? chan.slack : 'in-app'; }).join(', ');
      hist.unshift({ t: new Date(), name: x.c.name + ' (test)', ch: chSel.slice(), to: dest, status: 'Delivered (simulated)' }); save();
      G.toast('Test sent to ' + dest);
    }
    function saveRule() {
      if (!chSel.length) { G.toast('Pick at least one channel'); return false; }
      var x = current();
      var r = { id: existing ? existing.id : 'r' + Date.now(), preset: x.c.id, name: x.c.name, scope: $('#ab-scope').value, platform: $('#ab-plat').value, val: isFinite(x.val) ? x.val : x.c.val, win: $('#ab-win').value, sev: x.sev, ch: chSel.slice(), mode: $('#ab-mode').value, cooldown: +$('#ab-cd').value, on: existing ? existing.on : true, recipients: $('#ab-rcp').value };
      if (existing) rules[rules.indexOf(existing)] = r; else rules.unshift(r);
      save(); G.toast(existing ? 'Alert updated' : 'Alert created — you’ll get it on ' + chSel.join(' + '));
      if (o.after) o.after(r); else if (A.rerender) A.rerender();
    }
  };

  /* ---------- page ---------- */
  var tab = 'inbox';
  var chBadges = function (ch) { return ch.map(function (c) { return '<span class="pill">' + ({ email: '✉ Email', whatsapp: '◔ WhatsApp', app: '● In-app', slack: '# Slack' }[c] || c) + '</span>'; }).join(' '); };

  A.page = function (host) {
    var q = G.qs(); if (q.tab) tab = q.tab;
    var unread = A.unread();
    var tabs = [['inbox', 'Inbox', unread ? ' <span class="pill accent">' + unread + '</span>' : ''], ['rules', 'My alerts', ' <span class="pill">' + rules.length + '</span>'], ['catalogue', 'Browse alerts', ''], ['channels', 'Delivery', ''], ['history', 'Log', '']];
    var openA = inbox.filter(function (e) { return e.platform === G.state.platform && e.status !== 'ack'; }), critA = openA.filter(function (e) { return e.sev === 'critical'; });
    var say = openA.length ? '<b>' + openA.length + ' alert' + (openA.length > 1 ? 's' : '') + '</b> worth a look on ' + G.platName(G.state.platform) + '. ' + (critA.length ? '<b>' + critA.length + ' critical</b>: ' + esc(critA[0].title) + '.' : 'Nothing is critical.') : 'All clear on ' + G.platName(G.state.platform) + '. Nothing needs you right now.';
    host.innerHTML = G.head({ title: 'Alerts', actions: '<button class="btn primary" id="al-new">' + G.ico('plus') + 'New alert</button>' }) + G.status(say) +
      '<div class="tabs">' + tabs.map(function (t) { return '<button data-t="' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '">' + t[1] + t[2] + '</button>'; }).join('') + '</div><div id="al-body"></div>';
    G.$('#al-new').onclick = function () { A.builder({}); };
    G.$$('.tabs button', host).forEach(function (b) { b.onclick = function () { tab = b.dataset.t; A.page(host); }; });
    A.rerender = function () { A.page(host); };
    var body = G.$('#al-body');
    ({ inbox: inboxTab, rules: rulesTab, catalogue: catTab, channels: chanTab, history: histTab })[tab](body);
    G.wire(host); refreshBadge();
  };

  function inboxTab(b) {
    var f = G.store.get('al_filter', 'all');
    var P = G.state.platform, list = inbox.filter(function (e) { return e.platform === P && (f === 'all' || (f === 'new' ? e.status === 'new' : e.sev === f)); }).sort(function (a, c) { return c.t - a.t; });
    b.innerHTML = '<div class="actions" style="margin-bottom:14px"><div class="seg" id="al-f">' + [['all', 'All'], ['new', 'Unread'], ['critical', 'Critical'], ['warning', 'Warning'], ['info', 'Info']].map(function (x) { return '<button data-f="' + x[0] + '" class="' + (f === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><span class="grow" style="flex:1"></span><button class="btn sm" id="al-readall">Mark all as read</button></div>' +
      '<p class="muted" style="margin-bottom:10px;font-size:12.5px">Showing ' + G.platName(P) + ' alerts · ' + inbox.filter(function (e) { return e.platform !== P; }).length + ' on ' + G.platName(P === 'ig' ? 'yt' : 'ig') + ' (switch platform to view)</p><div class="card flush"><div class="list" style="padding:0 18px">' + (list.length ? list.map(function (e) {
        var c = D.catById[e.cat] || {};
        return '<div class="li" data-id="' + e.id + '" ><div class="ic ' + e.sev + '">' + G.ico(SEV_ICO[e.sev]) + '</div><div class="b"><div class="t">' + esc(e.title) + (e.status === 'new' ? ' <span class="pill accent">New</span>' : e.status === 'ack' ? ' <span class="pill pos">Handled</span>' : '') + '</div><div class="s">' + esc(e.body) + '</div>' +
          '<div class="muted" style="margin-top:6px;font-size:12.5px">' + esc(c.group || '') + ' · ' + F.ago(e.t) + '</div>' +
          '<div class="next" style="margin-top:12px"><a class="btn sm primary" href="' + e.link + '">Take action</a><button class="btn sm" data-act="why">Why did this happen?</button><button class="btn sm ghost" data-act="ack">Done</button></div></div></div>';
      }).join('') : '<div class="empty"><b>All clear</b>No alerts match this filter.</div>') + '</div></div>';
    G.$$('#al-f button', b).forEach(function (x) { x.onclick = function () { G.store.set('al_filter', x.dataset.f); A.rerender(); }; });
    G.$('#al-readall', b).onclick = function () { inbox.forEach(function (e) { if (e.status === 'new') e.status = 'seen'; }); save(); A.rerender(); };
    G.$$('.li', b).forEach(function (li) {
      var e = inbox.filter(function (x) { return x.id === li.dataset.id; })[0];
      G.$$('[data-act]', li).forEach(function (bt) {
        bt.onclick = function () {
          var a = bt.dataset.act;
          if (a === 'ack') { e.status = 'ack'; save(); A.rerender(); G.toast('Marked as handled'); }
          if (a === 'snooze') { e.status = 'seen'; save(); G.toast('Snoozed for 24h — similar alerts muted'); A.rerender(); }
          if (a === 'why') G.merlin.askAll('Why did this happen: ' + e.title);
          if (a === 'prev') G.modal({ title: 'Delivery preview', size: 'wide', body: A.preview({ sev: e.sev, title: e.title, body: e.body, name: (D.catById[e.cat] || {}).name, then: (D.catById[e.cat] || {}).then }), footer: false });
        };
      });
      li.querySelector('a.btn').addEventListener('click', function () { if (e.status === 'new') { e.status = 'seen'; save(); } });
    });
  }

  function rulesTab(b) {
    b.innerHTML = '<div class="card flush"><div class="tbl-wrap"><table><thead><tr><th>Alert</th><th>Applies to</th><th>Platform</th><th>Trigger</th><th>Severity</th><th>Delivery</th><th>On</th><th></th></tr></thead><tbody>' +
      (rules.length ? rules.map(function (r) {
        var c = D.catById[r.preset] || {};
        return '<tr><td class="wrap"><b>' + esc(r.name) + '</b><div class="muted" style="font-size:12px">' + esc(c.group || '') + ' · ' + (r.mode === 'anomaly' ? 'auto-anomaly' : r.mode === 'pct' ? '% vs baseline' : 'threshold') + '</div></td><td class="wrap">' + esc(r.scope) + '</td><td>' + G.platPill(r.platform) + '</td><td class="wrap">' + esc(c.cond || '') + ' <b>' + r.val + '</b> ' + esc(c.unit || '') + ' · ' + esc(r.win) + '</td><td><span class="pill ' + r.sev + '">' + r.sev + '</span></td><td class="wrap">' + chBadges(r.ch) + '</td>' +
          '<td><label class="switch"><input type="checkbox" data-tg="' + r.id + '"' + (r.on ? ' checked' : '') + '><span></span></label></td><td><button class="btn sm" data-ed="' + r.id + '">Edit</button> <button class="btn sm ghost danger" data-rm="' + r.id + '">Delete</button></td></tr>';
      }).join('') : '<tr><td colspan="8"><div class="empty"><b>No alerts set up</b>Start from the catalogue — one click per use case.</div></td></tr>') + '</tbody></table></div></div>';
    G.$$('[data-tg]', b).forEach(function (i) { i.onchange = function () { rules.filter(function (r) { return r.id === i.dataset.tg; })[0].on = i.checked; save(); G.toast(i.checked ? 'Alert on' : 'Alert paused'); }; });
    G.$$('[data-ed]', b).forEach(function (i) { i.onclick = function () { A.builder({ ruleId: i.dataset.ed }); }; });
    G.$$('[data-rm]', b).forEach(function (i) { i.onclick = function () { G.confirm('Delete this alert? You will stop receiving it.', function () { rules = rules.filter(function (r) { return r.id !== i.dataset.rm; }); save(); A.rerender(); }, 'Delete'); }; });
  }

  function catTab(b) {
    var groups = {}; D.catalog.forEach(function (c) { (groups[c.group] = groups[c.group] || []).push(c); });
    var gi = { 'Brand health': 'shield', 'Trend monitoring': 'chart', 'Competitor tracking': 'swap', 'Campaign': 'target', 'Creator': 'users', 'Reporting & data': 'file', 'AI visibility': 'spark' };
    b.innerHTML = '<p class="muted" style="margin-bottom:16px">' + D.catalog.length + ' ready-made alerts across ' + Object.keys(groups).length + ' use cases. Pick one, tune the threshold, choose Email or WhatsApp.</p>' + Object.keys(groups).map(function (g) {
      return '<div class="sect" style="margin-top:22px"><div class="sect-h"><h2 style="font-size:20px">' + G.ico(gi[g], '') .replace('<svg', '<svg style="width:18px;height:18px;vertical-align:-3px;margin-right:8px;color:var(--accent)"') + g + '</h2><p>' + groups[g].length + ' alerts</p></div><div class="grid g3">' +
        groups[g].map(function (c) {
          var on = rules.some(function (r) { return r.preset === c.id && r.on; });
          return '<div class="card"><div class="card-h" style="margin-bottom:8px"><h3>' + c.name + '</h3><span class="pill ' + c.sev + '">' + c.sev + '</span></div><p class="muted" style="font-size:13px;min-height:54px">' + c.desc + '</p><p style="font-size:12px;margin-top:8px;color:var(--dim)">Default: ' + c.cond + ' ' + c.val + ' ' + c.unit + '</p><div class="actions" style="margin-top:12px"><button class="btn sm ' + (on ? '' : 'primary') + '" data-use="' + c.id + '">' + (on ? '✓ Active — edit' : 'Set up') + '</button></div></div>';
        }).join('') + '</div></div>';
    }).join('');
    G.$$('[data-use]', b).forEach(function (i) { i.onclick = function () { var ex = rules.filter(function (r) { return r.preset === i.dataset.use; })[0]; A.builder(ex ? { ruleId: ex.id } : { preset: i.dataset.use }); }; });
  }

  function chanTab(b) {
    b.innerHTML = '<div class="grid g2"><div class="card"><div class="card-h"><h3>' + G.ico('mail').replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-3px;margin-right:6px"') + 'Email</h3><span class="pill pos">Verified</span></div><div class="field"><label>Recipients (comma separated)</label><input id="ch-email" value="' + esc(chan.email.join(', ')) + '"></div><p class="hint muted">Critical alerts are sent instantly; others are batched into the digest unless set to instant.</p></div>' +
      '<div class="card"><div class="card-h"><h3>' + G.ico('whatsapp').replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-3px;margin-right:6px"') + 'WhatsApp</h3><span class="pill pos">Opted in</span></div><div class="field"><label>Mobile number</label><input id="ch-wa" value="' + esc(chan.whatsapp) + '"></div><p class="hint muted">Delivered via WhatsApp Business templates. Reply “snooze” to mute for 24h.</p></div>' +
      '<div class="card"><div class="card-h"><h3># Slack</h3><span class="pill">Optional</span></div><div class="field"><label>Channel</label><input id="ch-sl" value="' + esc(chan.slack) + '"></div></div>' +
      '<div class="card"><div class="card-h"><h3>' + G.ico('clock').replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-3px;margin-right:6px"') + 'Quiet hours & digest</h3></div><div class="li" style="padding-top:0"><div class="b"><div class="t">Quiet hours</div><div class="s">Hold non-critical alerts overnight</div></div><label class="switch"><input type="checkbox" id="ch-q"' + (chan.quiet ? ' checked' : '') + '><span></span></label></div><div class="row2"><div class="field"><label>From</label><input id="ch-from" type="time" value="' + chan.from + '"></div><div class="field"><label>To</label><input id="ch-to" type="time" value="' + chan.to + '"></div></div>' +
      '<div class="li"><div class="b"><div class="t">Critical alerts bypass quiet hours</div></div><label class="switch"><input type="checkbox" id="ch-b"' + (chan.bypass ? ' checked' : '') + '><span></span></label></div><div class="field" style="margin-top:12px"><label>Daily brief time</label><input id="ch-dg" type="time" value="' + chan.digest + '"></div></div></div>' +
      '<div class="actions" style="margin-top:16px"><button class="btn primary" id="ch-save">Save channel settings</button><button class="btn" id="ch-test">Send test to email + WhatsApp</button></div>';
    G.$('#ch-save', b).onclick = function () {
      chan.email = G.$('#ch-email').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean); chan.whatsapp = G.$('#ch-wa').value; chan.slack = G.$('#ch-sl').value;
      chan.quiet = G.$('#ch-q').checked; chan.from = G.$('#ch-from').value; chan.to = G.$('#ch-to').value; chan.bypass = G.$('#ch-b').checked; chan.digest = G.$('#ch-dg').value; save(); G.toast('Channel settings saved');
    };
    G.$('#ch-test', b).onclick = function () { hist.unshift({ t: new Date(), name: 'Channel test', ch: ['email', 'whatsapp'], to: chan.email[0] + ', ' + chan.whatsapp, status: 'Delivered (simulated)' }); save(); G.toast('Test sent to ' + chan.email[0] + ' and ' + chan.whatsapp); };
  }

  function histTab(b) {
    var rows = hist.concat(inbox.map(function (e) { return { t: e.t, name: e.title, ch: e.ch, to: e.ch.map(function (c) { return c === 'email' ? chan.email[0] : chan.whatsapp; }).join(', '), status: 'Delivered' }; })).sort(function (a, c) { return c.t - a.t; });
    b.innerHTML = '<div class="card flush"><div class="tbl-wrap"><table><thead><tr><th>Sent</th><th>Alert</th><th>Channel</th><th>To</th><th>Status</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><td>' + F.ago(r.t) + '</td><td class="wrap">' + esc(r.name) + '</td><td>' + chBadges(r.ch) + '</td><td class="wrap muted">' + esc(r.to) + '</td><td><span class="pill pos">' + esc(r.status) + '</span></td></tr>'; }).join('') + '</tbody></table></div></div>' +
      '<p class="muted" style="margin-top:12px;font-size:12.5px">Demo workspace: delivery is simulated and logged here. Production delivery uses an email provider and approved WhatsApp Business templates.</p>';
  }
  /* Alerts are coming soon: every entry point opens the preview instead of the builder */
  A.builder = function () { G.soon('alerts'); };
})(window.G5 = window.G5 || {});
