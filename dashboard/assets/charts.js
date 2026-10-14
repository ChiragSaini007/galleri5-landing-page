/* Tiny SVG chart kit with hover tooltips (no dependencies) */
(function (G) {
  var C = {};
  var uid = 0;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function nice(max) { if (max <= 0) return 1; var p = Math.pow(10, Math.floor(Math.log10(max))), n = max / p; var s = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10; return s * p; }
  function el(host) { return typeof host === 'string' ? document.querySelector(host) : host; }
  function tipHtml(title, rows) { return '<b>' + esc(title) + '</b>' + rows.map(function (r) { return '<div><span><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:' + r.color + ';margin-right:6px"></i>' + esc(r.name) + '</span><span class="num">' + r.v + '</span></div>'; }).join(''); }

  /* line / area */
  C.line = function (host, spec) {
    host = el(host); if (!host) return;
    var W = 860, H = spec.h || 260, pl = 46, pr = 12, pt = 10, pb = 26;
    var S = spec.series.filter(function (s) { return s.data && s.data.length; });
    var n = S[0].data.length;
    var stack = spec.stacked;
    var maxV = 0;
    for (var i = 0; i < n; i++) { var t = 0; S.forEach(function (s) { t = stack ? t + s.data[i] : Math.max(t, s.data[i]); }); maxV = Math.max(maxV, t); }
    var top = nice(maxV * 1.08), fmt = spec.fmt || G.fmt.n;
    var x = function (i) { return pl + (W - pl - pr) * (n === 1 ? .5 : i / (n - 1)); };
    var y = function (v) { return pt + (H - pt - pb) * (1 - v / top); };
    var g = '', ticks = 4;
    for (var k = 0; k <= ticks; k++) { var v = top * k / ticks; g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text x="' + (pl - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + esc(fmt(v)) + '</text>'; }
    var labs = '', step = Math.ceil(n / 7);
    for (var j = 0; j < n; j += step) labs += '<text x="' + x(j) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(spec.labels[j]) + '</text>';
    var paths = '', base = new Array(n).fill(0);
    S.forEach(function (s, si) {
      var pts = s.data.map(function (v, i) { var b = stack ? base[i] : 0; return [x(i), y(v + b), y(b)]; });
      var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('');
      if (s.fill !== false) {
        var area = d + pts.slice().reverse().map(function (p) { return 'L' + p[0].toFixed(1) + ' ' + p[2].toFixed(1); }).join('') + 'Z';
        var gid = 'g' + (++uid);
        paths += '<defs><linearGradient id="' + gid + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="' + s.color + '" stop-opacity="' + (stack ? .5 : .22) + '"/><stop offset="1" stop-color="' + s.color + '" stop-opacity="' + (stack ? .15 : 0) + '"/></linearGradient></defs><path d="' + area + '" fill="url(#' + gid + ')"/>';
      }
      paths += '<path d="' + d + '" fill="none" stroke="' + s.color + '" stroke-width="2" stroke-linejoin="round" stroke-dasharray="' + (s.dash || '') + '"/>';
      if (stack) s.data.forEach(function (v, i) { base[i] += v; });
    });
    host.classList.add('chart');
    host.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(spec.label || 'Line chart') + '"><g class="grid">' + g + '</g>' + labs + paths + '<line class="cur" x1="0" x2="0" y1="' + pt + '" y2="' + (H - pb) + '" stroke="currentColor" stroke-opacity=".35" style="display:none"/></svg><div class="tip" style="display:none"></div>' +
      (spec.legend === false ? '' : '<div class="legend">' + S.map(function (s) { return '<span><i style="background:' + s.color + '"></i>' + esc(s.name) + '</span>'; }).join('') + '</div>');
    var svg = host.querySelector('svg'), tip = host.querySelector('.tip'), cur = host.querySelector('.cur');
    function move(e) {
      var r = svg.getBoundingClientRect(); var px = ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) / r.width * W;
      var i = Math.round((px - pl) / (W - pl - pr) * (n - 1)); i = Math.max(0, Math.min(n - 1, i));
      cur.setAttribute('x1', x(i)); cur.setAttribute('x2', x(i)); cur.style.display = '';
      tip.innerHTML = tipHtml(spec.labelsFull ? spec.labelsFull[i] : spec.labels[i], S.map(function (s) { return { name: s.name, color: s.color, v: (spec.tipFmt || fmt)(s.data[i]) }; }));
      tip.style.display = ''; tip.style.left = Math.min(Math.max(x(i) / W * r.width, 70), r.width - 70) + 'px'; tip.style.top = '40px';
    }
    svg.addEventListener('mousemove', move); svg.addEventListener('touchmove', move, { passive: true });
    svg.addEventListener('mouseleave', function () { tip.style.display = 'none'; cur.style.display = 'none'; });
  };

  /* grouped / stacked vertical bars */
  C.vbars = function (host, spec) {
    host = el(host); if (!host) return;
    var W = 860, H = spec.h || 240, pl = 46, pr = 10, pt = 10, pb = 28, n = spec.labels.length, S = spec.series;
    var maxV = 0; for (var i = 0; i < n; i++) { var t = 0; S.forEach(function (s) { t = spec.stacked ? t + s.data[i] : Math.max(t, s.data[i]); }); maxV = Math.max(maxV, t); }
    var top = nice(maxV * 1.08), fmt = spec.fmt || G.fmt.n, bw = (W - pl - pr) / n;
    var y = function (v) { return pt + (H - pt - pb) * (1 - v / top); };
    var g = ''; for (var k = 0; k <= 4; k++) { var v = top * k / 4; g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text x="' + (pl - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + esc(fmt(v)) + '</text>'; }
    var bars = '', labs = '';
    spec.labels.forEach(function (lb, i) {
      var inner = bw * .68, x0 = pl + i * bw + (bw - inner) / 2, off = 0;
      S.forEach(function (s, si) {
        var h = (H - pt - pb) * s.data[i] / top;
        if (spec.stacked) { bars += '<rect x="' + x0 + '" y="' + (y(0) - h - off) + '" width="' + inner + '" height="' + Math.max(h, 0) + '" fill="' + s.color + '" rx="2"/>'; off += h; }
        else { var w = inner / S.length; bars += '<rect x="' + (x0 + si * w) + '" y="' + (y(0) - h) + '" width="' + (w - 2) + '" height="' + Math.max(h, 0) + '" fill="' + s.color + '" rx="3"/>'; }
      });
      if (n <= 14 || i % Math.ceil(n / 12) === 0) labs += '<text x="' + (pl + i * bw + bw / 2) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(lb) + '</text>';
    });
    host.classList.add('chart');
    host.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '"><g class="grid">' + g + '</g>' + bars + labs + '</svg><div class="tip" style="display:none"></div><div class="legend">' + S.map(function (s) { return '<span><i style="background:' + s.color + '"></i>' + esc(s.name) + '</span>'; }).join('') + '</div>';
    var svg = host.querySelector('svg'), tip = host.querySelector('.tip');
    svg.addEventListener('mousemove', function (e) {
      var r = svg.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * W, i = Math.floor((px - pl) / bw);
      if (i < 0 || i >= n) { tip.style.display = 'none'; return; }
      tip.innerHTML = tipHtml(spec.labels[i], S.map(function (s) { return { name: s.name, color: s.color, v: fmt(s.data[i]) }; }));
      tip.style.display = ''; tip.style.left = Math.min(Math.max((pl + i * bw + bw / 2) / W * r.width, 70), r.width - 70) + 'px'; tip.style.top = '30px';
    });
    svg.addEventListener('mouseleave', function () { tip.style.display = 'none'; });
  };

  /* donut */
  C.donut = function (host, spec) {
    host = el(host); if (!host) return;
    var tot = spec.items.reduce(function (a, b) { return a + b.value; }, 0) || 1, R = 70, r = 48, cx = 80, cy = 80, a0 = -Math.PI / 2, paths = '';
    spec.items.forEach(function (it) {
      var a1 = a0 + it.value / tot * Math.PI * 2 - .012;
      var large = a1 - a0 > Math.PI ? 1 : 0;
      var p = function (rad, a) { return (cx + rad * Math.cos(a)).toFixed(2) + ' ' + (cy + rad * Math.sin(a)).toFixed(2); };
      paths += '<path d="M' + p(R, a0) + 'A' + R + ' ' + R + ' 0 ' + large + ' 1 ' + p(R, a1) + 'L' + p(r, a1) + 'A' + r + ' ' + r + ' 0 ' + large + ' 0 ' + p(r, a0) + 'Z" fill="' + it.color + '"><title>' + esc(it.label) + ': ' + (it.value / tot * 100).toFixed(1) + '%</title></path>';
      a0 += it.value / tot * Math.PI * 2;
    });
    host.innerHTML = '<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap"><svg viewBox="0 0 160 160" width="160" height="160" style="flex:none">' + paths +
      (spec.center ? '<text x="80" y="78" text-anchor="middle" style="fill:var(--text);font-size:20px;font-weight:700">' + esc(spec.center.v) + '</text><text x="80" y="95" text-anchor="middle" style="font-size:10px;fill:var(--muted)">' + esc(spec.center.l) + '</text>' : '') +
      '</svg><div style="flex:1;min-width:140px">' + spec.items.map(function (it) { return '<div style="display:flex;justify-content:space-between;gap:10px;padding:4px 0;font-size:13px"><span><i style="display:inline-block;width:9px;height:9px;border-radius:3px;background:' + it.color + ';margin-right:8px"></i>' + esc(it.label) + '</span><b class="num">' + (spec.fmt ? spec.fmt(it.value) : (it.value / tot * 100).toFixed(0) + '%') + '</b></div>'; }).join('') + '</div></div>';
  };

  /* inline sparkline */
  C.spark = function (data, color, w, h) {
    w = w || 120; h = h || 30; var mx = Math.max.apply(null, data), mn = Math.min.apply(null, data), rg = mx - mn || 1;
    var pts = data.map(function (v, i) { return [(w * i / (data.length - 1)).toFixed(1), (h - 3 - (h - 6) * (v - mn) / rg).toFixed(1)]; });
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join('');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="' + h + '" preserveAspectRatio="none"><path d="' + d + 'L' + w + ' ' + h + 'L0 ' + h + 'Z" fill="' + color + '" opacity=".14"/><path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>';
  };

  /* horizontal bar rows */
  C.hbars = function (items, o) {
    o = o || {}; var mx = o.max || Math.max.apply(null, items.map(function (i) { return i.value; })) || 1;
    return items.map(function (it) { return '<div class="rowbar"><span class="n" title="' + esc(it.label) + '">' + esc(it.label) + '</span><div class="bar ' + (it.cls || '') + '"><i style="width:' + Math.max(2, it.value / mx * 100).toFixed(1) + '%' + (it.color ? ';background:' + it.color : '') + '"></i></div><span class="vv">' + (o.fmt ? o.fmt(it.value) : G.fmt.n(it.value)) + '</span></div>'; }).join('');
  };

  /* posting heat map */
  C.heat = function (host, matrix, o) {
    host = el(host); var mx = Math.max.apply(null, [].concat.apply([], matrix)) || 1, dn = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    var h = '<div class="heat" style="grid-template-columns:34px repeat(12,1fr)"><div></div>';
    for (var c = 0; c < 12; c++) h += '<div style="background:none;aspect-ratio:auto;font-size:10px;color:var(--dim);text-align:center">' + (c * 2) + 'h</div>';
    matrix.forEach(function (row, r) { h += '<div style="background:none;aspect-ratio:auto;font-size:11px;color:var(--muted);align-self:center">' + dn[r] + '</div>'; row.forEach(function (v, c) { h += '<div title="' + dn[r] + ' ' + c * 2 + ':00 — ' + (o && o.fmt ? o.fmt(v) : v) + '" style="opacity:' + (.08 + .92 * v / mx).toFixed(2) + '"></div>'; }); });
    host.innerHTML = h + '</div>';
  };

  G.chart = C; G.esc = esc;
})(window.G5 = window.G5 || {});
