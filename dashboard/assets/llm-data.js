/* LLM Insights: seeded AI-visibility data (how ChatGPT, Gemini and Perplexity talk about the brand vs rivals) */
(function (G) {
  var D = G.data, F = G.fmt;
  var L = G.llm = {};

  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  L.engines = [
    { id: 'gpt', name: 'ChatGPT', color: '#2FBF9B' },
    { id: 'gem', name: 'Gemini', color: '#6AA8FF' },
    { id: 'ppx', name: 'Perplexity', color: '#C58BFF' },
    { id: 'cld', name: 'Claude', color: '#E07A5F' },
    { id: 'gao', name: 'Google AI Overviews', color: '#F2B84B' }
  ];
  L.engById = {}; L.engines.forEach(function (e) { L.engById[e.id] = e; });
  L.brands = [
    { name: 'Lumera', color: '#F5C400', you: true },
    { name: 'Auréa', color: '#FF8A5C' },
    { name: 'Nuvo Skin', color: '#6AA8FF' },
    { name: 'Petal & Co', color: '#4FBF7A' }
  ];
  L.stages = ['Discovery', 'Consideration', 'Comparison', 'Brand', 'Purchase'];

  /* ---------- tracked prompts ---------- */
  L.prompts = [
    { id: 'p1', q: 'Best sunscreen for oily skin in India', stage: 'Discovery' },
    { id: 'p2', q: 'Best vitamin C serum under ₹1,000', stage: 'Consideration' },
    { id: 'p3', q: 'Is Lumera SPF 50 good for sensitive skin?', stage: 'Brand' },
    { id: 'p4', q: 'Lumera vs Auréa: which serum is better?', stage: 'Comparison' },
    { id: 'p5', q: 'Dermatologist-recommended Indian skincare brands', stage: 'Discovery' },
    { id: 'p6', q: 'Top K-beauty inspired Indian skincare brands', stage: 'Discovery' },
    { id: 'p7', q: 'Is Lumera cruelty-free?', stage: 'Brand' },
    { id: 'p8', q: 'Skincare routine for humid Indian monsoon', stage: 'Discovery' },
    { id: 'p9', q: 'Lumera Glow Serum price and reviews', stage: 'Brand' },
    { id: 'p10', q: 'Best skincare brand for acne scars', stage: 'Consideration' },
    { id: 'p11', q: 'Nuvo Skin vs Petal & Co vs Lumera', stage: 'Comparison' },
    { id: 'p12', q: 'Where to buy Lumera products online', stage: 'Purchase' }
  ];

  /* ---------- daily share of AI answers, per engine and brand (sums to 100) ---------- */
  var BASE = {
    gpt: { 'Lumera': 27, 'Auréa': 24, 'Nuvo Skin': 19, 'Petal & Co': 30 },
    gem: { 'Lumera': 25, 'Auréa': 28, 'Nuvo Skin': 20, 'Petal & Co': 27 },
    ppx: { 'Lumera': 31, 'Auréa': 21, 'Nuvo Skin': 22, 'Petal & Co': 26 },
    cld: { 'Lumera': 24, 'Auréa': 26, 'Nuvo Skin': 18, 'Petal & Co': 32 },
    gao: { 'Lumera': 22, 'Auréa': 27, 'Nuvo Skin': 24, 'Petal & Co': 27 }
  };
  var n = D.days.length;
  L.days = D.days;
  L.series = {};
  L.engines.forEach(function (e) {
    var r = mulberry(hash('llm:' + e.id)), per = {};
    L.brands.forEach(function (b) {
      var base = BASE[e.id][b.name], arr = [];
      for (var i = 0; i < n; i++) {
        var drift = (i - n / 2) / n * (b.you ? 3.2 : 0);
        var story = 0;
        if (e.id === 'gem' && i >= n - 12) story = b.you ? -(i - (n - 12)) * .38 : (b.name === 'Nuvo Skin' ? (i - (n - 12)) * .3 : 0);
        if (e.id === 'gao' && i >= n - 25) story = b.you ? (i - (n - 25)) * .1 : 0;
        if (e.id === 'ppx' && i >= n - 20) story = b.you ? (i - (n - 20)) * .12 : 0;
        arr.push(Math.max(4, base + drift + story + (r() - .5) * 2.4));
      }
      per[b.name] = arr;
    });
    for (var d = 0; d < n; d++) { var tot = 0; L.brands.forEach(function (b) { tot += per[b.name][d]; }); L.brands.forEach(function (b) { per[b.name][d] = per[b.name][d] / tot * 100; }); }
    L.series[e.id] = per;
  });

  function avg(a) { return a.length ? a.reduce(function (s, v) { return s + v; }, 0) / a.length : 0; }
  /* mean share over the last `range` days (or the window before it when `prev`) */
  L.share = function (eng, brand, range, prev) {
    var ids = eng === 'all' ? L.engines.map(function (e) { return e.id; }) : [eng];
    var to = (prev ? n - range : n) - (G.state.endOff || 0), from = Math.max(0, to - range);
    return avg(ids.map(function (id) { return avg(L.series[id][brand].slice(from, to)); }));
  };
  L.shareSeries = function (eng, brand) {
    if (eng !== 'all') return L.series[eng][brand];
    var out = []; for (var i = 0; i < n; i++) out.push(avg(L.engines.map(function (e) { return L.series[e.id][brand][i]; }))); return out;
  };

  /* ---------- per-prompt, per-engine answers ---------- */
  var SOURCES = [
    { name: 'nykaa.com (reviews)', type: 'Retail' }, { name: 'reddit.com/r/IndianSkincareAddicts', type: 'Community' }, { name: 'youtube.com (creator reviews)', type: 'Creator' },
    { name: 'instagram.com (creator posts)', type: 'Creator' }, { name: 'healthline.com', type: 'Editorial' }, { name: 'allure.com', type: 'Editorial' },
    { name: 'lumera.in', type: 'Brand site' }, { name: 'timesofindia.com (lifestyle)', type: 'Editorial' }, { name: 'amazon.in', type: 'Retail' }, { name: 'purplle.com', type: 'Retail' }
  ];
  var CLAIMS = {            // curated inaccurate statements (demo)
    'p3:ppx': { claim: 'Describes the Lumera sunscreen as SPF 30.', fact: 'The current formula is SPF 50 PA++++ (the SPF 30 version was retired in 2025).', sev: 'warning' },
    'p4:gem': { claim: 'Says the Lumera Glow Serum has been discontinued.', fact: 'Glow Serum is in stock and is a current bestseller.', sev: 'critical' },
    'p7:gem': { claim: 'Says Lumera is not certified cruelty-free.', fact: 'Lumera holds a cruelty-free certification (renewed 2026).', sev: 'critical' },
    'p12:gao': { claim: 'Says Lumera is sold only on Nykaa.', fact: 'Lumera is also sold on Amazon, Purplle and lumera.in.', sev: 'warning' },
    'p9:gpt': { claim: 'Quotes the Glow Serum at ₹1,499.', fact: 'The current price is ₹899 (30 ml).', sev: 'warning' }
  };
  var SNIP = {
    pos: ['Lightweight, ingredient-transparent formulas with strong value for money.', 'Praised for non-greasy sunscreens that suit humid weather.', 'A dermatologist-friendly newer brand with an honest ingredient story.'],
    neu: ['An Indian skincare brand with serums and sunscreens across mid-range prices.', 'Newer brand; reviews are mixed and depend on skin type.'],
    neg: ['Some users report that the serum feels sticky in humidity and find the price high.']
  };

  L.results = {};
  L.prompts.forEach(function (p) {
    L.results[p.id] = {};
    L.engines.forEach(function (e) {
      var r = mulberry(hash(p.id + e.id)), order = L.brands.map(function (b) { return b.name; });
      for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = order[i]; order[i] = order[j]; order[j] = t; }
      var bias = { gpt: .66, gem: .56, ppx: .74, cld: .6, gao: .52 }[e.id] + (p.stage === 'Brand' ? .5 : p.stage === 'Comparison' ? .3 : p.stage === 'Purchase' ? .2 : 0);
      var inList = r() < bias || p.stage === 'Brand';
      var ranked = order.filter(function (b) { return b !== 'Lumera'; }).slice(0, 2 + Math.floor(r() * 2));
      if (inList) { var pos = p.stage === 'Brand' ? 0 : Math.min(ranked.length, Math.floor(r() * (ranked.length + 1))); ranked.splice(pos, 0, 'Lumera'); }
      var sr = r(), sent = !inList ? null : sr < .62 ? 'pos' : sr < .9 ? 'neu' : 'neg';
      var claim = CLAIMS[p.id + ':' + e.id] || null;
      var k = hash(p.id + e.id + 's'), srcs = [SOURCES[k % SOURCES.length], SOURCES[(k >>> 3) % SOURCES.length], SOURCES[(k >>> 6) % SOURCES.length]].filter(function (s, i, a) { return a.indexOf(s) === i; });
      if (claim) { ranked = ranked.filter(function (b) { return b !== 'Lumera'; }); ranked.splice(0, 0, 'Lumera'); sent = sent || 'neu'; }
      L.results[p.id][e.id] = { ranked: ranked, pos: inList || claim ? ranked.indexOf('Lumera') + 1 : 0, sent: inList || claim ? sent : null, claim: claim, sources: srcs, snippet: inList || claim ? (SNIP[sent][k % SNIP[sent].length]) : null };
    });
  });

  /* ---------- aggregates for the current engine filter ---------- */
  function cells(eng) {
    var out = []; L.prompts.forEach(function (p) { L.engines.forEach(function (e) { if (eng === 'all' || eng === e.id) out.push({ p: p, e: e, r: L.results[p.id][e.id] }); }); }); return out;
  }
  L.kpis = function (eng, range) {
    var c = cells(eng), m = c.filter(function (x) { return x.r.pos > 0; });
    var sh = L.share(eng, 'Lumera', range), shp = L.share(eng, 'Lumera', range, true);
    var pos = m.length ? avg(m.map(function (x) { return x.r.pos; })) : 0;
    var s = m.filter(function (x) { return x.r.sent; }), net = s.length ? (s.filter(function (x) { return x.r.sent === 'pos'; }).length - s.filter(function (x) { return x.r.sent === 'neg'; }).length) / s.length * 100 : 0;
    var bad = c.filter(function (x) { return x.r.claim; }).length;
    return { share: sh, shareDelta: sh - shp, mention: m.length / c.length * 100, mentions: m.length, total: c.length, pos: pos, net: net, flagged: bad, accuracy: m.length ? (1 - bad / m.length) * 100 : 100 };
  };
  L.brandBoard = function (eng, range) {
    return L.brands.map(function (b) { var s = L.share(eng, b.name, range), p = L.share(eng, b.name, range, true); return { brand: b, share: s, delta: s - p }; }).sort(function (a, z) { return z.share - a.share; });
  };
  L.engineRows = function (range) {
    return L.engines.map(function (e) { var k = L.kpis(e.id, range); return { e: e, k: k, spark: L.series[e.id]['Lumera'].slice(-30) }; });
  };
  L.flagged = function () {
    var out = []; L.prompts.forEach(function (p) { L.engines.forEach(function (e) { var r = L.results[p.id][e.id]; if (r.claim) out.push({ p: p, e: e, c: r.claim }); }); }); return out;
  };
  L.sources = function (eng) {
    var m = {}; cells(eng).forEach(function (x) { x.r.sources.forEach(function (s) { var o = m[s.name] = m[s.name] || { name: s.name, type: s.type, n: 0 }; o.n++; }); });
    return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, z) { return z.n - a.n; });
  };
  L.creatorsCited = function () {
    return (D.creators || []).slice(0, 4).map(function (c, i) { return { c: c, n: 9 - i * 2 }; });
  };
  L.descriptions = function () {
    return L.engines.map(function (e) {
      var text = { gpt: 'Indian skincare brand known for lightweight serums and sunscreens, praised for ingredient transparency and value, with occasional comments about price.', gem: 'Newer Indian skincare brand with a serum-and-sunscreen range. Reviews are generally positive, though some details about the range are out of date.', ppx: 'Dermatologist-friendly Indian skincare brand frequently recommended in Reddit threads and creator reviews for non-greasy sunscreens.', cld: 'Indian skincare brand focused on lightweight serums and sunscreens with transparent ingredient lists. Often recommended for humid climates, with price being the main reservation.', gao: 'Popular Indian skincare brand with serums and SPF. Summarised from Nykaa listings, editorial roundups and creator reviews.' }[e.id];
      var bad = L.flagged().filter(function (x) { return x.e.id === e.id; });
      return { e: e, text: text, themes: { gpt: ['Lightweight', 'Ingredient-transparent', 'Value'], gem: ['Serums', 'Sunscreen', 'Mixed reviews'], ppx: ['Non-greasy SPF', 'Reddit favourite', 'Dermat-friendly'], cld: ['Transparent ingredients', 'Humid-climate friendly', 'Price'], gao: ['Nykaa listings', 'Editorial roundups', 'Creator reviews'] }[e.id], flagged: bad };
    });
  };
  L.actions = function (eng, range) {
    var k = L.kpis(eng, range), f = L.flagged(), board = L.brandBoard(eng, range), lead = board[0];
    var acts = [];
    var gemFlag = f.filter(function (x) { return x.e.id === 'gem'; })[0];
    if (gemFlag) acts.push({ t: 'Correct the Gemini errors', d: 'Gemini ' + gemFlag.c.claim.charAt(0).toLowerCase() + gemFlag.c.claim.slice(1) + ' Publish a clear FAQ and product page schema, and cite certification pages.', sev: 'critical' });
    if (!lead.brand.you) acts.push({ t: 'Close the gap to ' + lead.brand.name, d: lead.brand.name + ' appears in ' + lead.share.toFixed(0) + '% of answers vs your ' + L.share(eng, 'Lumera', range).toFixed(0) + '%. Target the Discovery prompts where you are missing.', sev: 'warning' });
    acts.push({ t: 'Feed the sources AI trusts', d: 'Reddit threads, Nykaa reviews and creator YouTube videos are cited most. Brief two dermat creators on the unanswered prompts.', sev: 'info' });
    var miss = L.prompts.filter(function (p) { return cells(eng).filter(function (x) { return x.p.id === p.id && x.r.pos === 0; }).length >= (eng === 'all' ? 2 : 1); });
    if (miss.length) acts.push({ t: miss.length + ' prompts where you are absent', d: 'Start with “' + miss[0].q + '”. Publish a comparison page that answers it directly.', sev: 'warning' });
    return acts;
  };
})(window.G5 = window.G5 || {});
