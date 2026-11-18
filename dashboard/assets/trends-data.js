/* Trends dashboards — seeded demo generator (fictional brands, illustrative numbers) */
(function (G) {
  var D = G.data, T = G.trends = {};
  var mb = D.mulberry, hash = D.hash, shuffle = D.shuffle;
  var rn = function (r, a, b) { return a + r() * (b - a); };
  var ri = function (r, a, b) { return Math.round(rn(r, a, b)); };

  T.categories = ['Beauty & Personal Care', 'Culture, Faith & Celebrations', 'Education, Business & Finance', 'Entertainment & Media', 'Fashion & Style', 'Food & Beverage', 'Home & Shopping', 'Lifestyle & Self', 'Pets & Animals', 'Politics, News & Society', 'Sports & Fitness', 'Tech & Auto', 'Travel'];
  T.stages = ['Accelerating', 'Emerging', 'Peak', 'Decelerating', 'Dormant'];
  T.types = ['Content', 'Product', 'Topic', 'Audio', 'Format'];
  T.stageColor = { Accelerating: 'var(--pos)', Emerging: 'var(--info)', Peak: 'var(--accent)', Decelerating: 'var(--warn)', Dormant: 'var(--dim)' };

  var NAMES = {
    'Fashion & Style': ['Affordable Home Hauls', 'Festival Fashion Offers', 'Festival Fashion Promotion', 'Retail Sales Showcase', 'Ethnic 80s Retro Revival', 'Ethnic Wear Haul Showcase', 'Ethnic Style Showcase', 'Ethnic Elegance Showcase', 'Traditional Elegance', 'Styled Outdoor Vibes', 'Star Style Showcase', 'Style Showcase', 'Retro Rewind', 'Airport Fashion Looks', 'Saree Drape Tutorials', 'GRWM Office Edit', 'Thrift & Upcycle', 'Wedding Guest Looks', 'Streetwear Drops', 'Kids Fashion Hauls', 'Celebrity Outfit Breakdowns', 'Capsule Wardrobe', 'Denim Styling', 'Monsoon Outfit Ideas', 'Jewellery Layering', 'Sneaker Unboxing', 'Plus-size Styling', 'Sustainable Fashion Swaps'],
    'Beauty & Personal Care': ['Glass Skin Routine', '5-Step K-beauty', 'Sunscreen Reapplication Hacks', 'No-makeup Makeup', 'Clean Girl Aesthetic', 'Festival Glam Looks', 'Bridal Makeup Tutorials', 'Lipstick Swatch Hauls', 'Rosemary Oil Hair Growth', 'Scalp Care Rituals', 'Hair Fall Myths', 'Skin Barrier Repair', 'Dupes vs Luxe', 'GRWM Date Night', 'Perfume Layering', 'Minimal Nail Art', 'Derm Reacts', 'Budget Beauty Hauls', 'Men’s Grooming Routine', 'Body Care Rituals', 'Retinol Starter Guide', 'Sheet Mask Sunday', 'Under-eye Concealer Hacks', 'Lip Care Rituals', 'Hairstyle Quick Fixes', 'Summer Skin Prep', 'Ingredient Explainers', 'Pre-wedding Skincare']
  };
  var GENERIC = ['Haul', 'Tutorial', 'Challenge', 'Reaction', 'Review', 'Tips & Tricks', 'Day in the Life', 'Behind the Scenes', 'Myths Busted', 'Budget Picks', 'Before & After', 'Unboxing', 'Q&A', 'Trend Remix'];
  var HOOKS = {
    'Fashion & Style': ['GRWM', 'Comment For Link', 'Outfit Showcase', 'Collaboration', 'Transition', 'Trending Reels', 'Discount Code', 'Transformation', 'Unboxing', 'Product Showcase', 'Outfit Reveal', 'Haul', 'POV', 'Sale Announcement'],
    'Beauty & Personal Care': ['Get Ready With Me', 'Before & After', 'Derm Reacts', 'Product Swatch', 'Routine Breakdown', 'Comment For Link', 'Dupe Test', 'Ingredient Explainer', 'Unboxing', 'Transformation', 'POV', 'Discount Code', 'Myth vs Fact', 'Texture Shot']
  };
  var HOOKS_G = ['Tutorial', 'Before & After', 'Haul', 'Review', 'Unboxing', 'POV', 'Challenge', 'Quick Tips', 'Behind the Scenes', 'Comment For Link', 'Discount Code', 'Day in the Life', 'Transformation', 'Q&A'];
  var CONCEPTS = {
    'Fashion & Style': ['Fashion', 'Celebrity Style', 'Indian Fashion', 'Saree', 'Celebrity Fashion', 'Traditional Outfit', 'Traditional Attire', 'Airport Fashion', 'Discount Offer', 'Festive Shopping', 'Kids Fashion', 'Street Style', 'Wedding Wear', 'Accessories'],
    'Beauty & Personal Care': ['Skincare Routine', 'Sunscreen', 'Hair Growth', 'Makeup Tutorial', 'Bridal Beauty', 'Dermatologist Advice', 'Budget Beauty', 'Ayurvedic', 'Clean Beauty', 'Festive Glam', 'Fragrance', 'Men’s Grooming', 'Body Care', 'Nail Care']
  };
  var CONCEPTS_G = ['Everyday Use', 'Budget Friendly', 'Festive Edit', 'Expert Advice', 'Beginner Guide', 'Premium Picks', 'Local Favourites', 'Sustainable Choices', 'Quick Hacks', 'Celebrity Pick', 'Regional Special', 'Gifting', 'Seasonal', 'Viral Finds'];
  var BRANDS = {
    'Fashion & Style': ['Rangmanch', 'Threadly', 'Kurtique', 'StyleBazaar', 'Nayra Fashion', 'Urban Pallu', 'Denimrow', 'Kidoo', 'Saree Studio', 'WearIndia', 'Jaipur Loom', 'Cotton Club', 'Zari Lane', 'Loomwise'],
    'Beauty & Personal Care': ['Glowhaus', 'Rooted', 'Bloomwell', 'Silk & Sage', 'Ojas', 'Moonpetal', 'Clay & Co', 'Revive Rituals', 'Amber Lab', 'Zest Beauty', 'Kesar & Co', 'Nectar Skin', 'Lavish Leaf', 'Hazel India']
  };
  var BRANDS_G = ['Northwind', 'Marigold', 'Kaveri Co', 'Brightside', 'Orchid Labs', 'Saffron Home', 'Banyan', 'Cobalt', 'Juniper', 'Atlas India', 'Pebble', 'Sparrow', 'Lotus & Loom', 'Meridian'];
  var STATES = ['Maharashtra', 'Karnataka', 'Tamil Nadu', 'Rajasthan', 'Uttar Pradesh', 'Kerala', 'Odisha', 'Jharkhand', 'Uttarakhand', 'West Bengal', 'Delhi', 'Gujarat', 'Telangana'];
  var LANGS = ['Hindi', 'English', 'Hinglish', 'Marathi', 'Tamil', 'Telugu', 'Kannada', 'Bengali', 'Punjabi', 'Malayalam'];
  var FORMATS = { ig: [['Reel', 62], ['Carousel', 15], ['Static', 15], ['Story', 8]], yt: [['Shorts', 47], ['Long-form', 40], ['Live', 7], ['Community', 6]] };

  function trendNames(cat) {
    if (NAMES[cat]) return NAMES[cat];
    var base = cat.split(/ & |, /)[0];
    return GENERIC.map(function (g) { return base + ' ' + g; }).concat(GENERIC.map(function (g) { return 'Festive ' + base + ' ' + g; }));
  }
  function weeklySeries(r, stage, posts) {
    var out = [], n = 10, p = Math.max(posts, 2);
    for (var i = 0; i < n; i++) {
      var t = i / (n - 1), f;
      f = stage === 'Accelerating' ? Math.pow(.15 + .85 * t, 2.2) : stage === 'Emerging' ? .2 + .8 * t * t : stage === 'Peak' ? .75 + .25 * Math.sin(t * 3) : stage === 'Decelerating' ? 1.8 - 1.5 * t : .35 - .25 * t;
      out.push(Math.max(0, Math.round(p * Math.max(.02, f) * rn(r, .85, 1.15))));
    }
    out[n - 1] = posts; return out;
  }

  T.build = function (dash) {
    var seed = hash(dash.id + dash.platform + dash.category), r = mb(seed), p = dash.platform;
    var names = trendNames(dash.category).slice(0, 28);
    var stageBag = shuffle([].concat(Array(2).fill('Accelerating'), Array(4).fill('Emerging'), Array(7).fill('Peak'), Array(9).fill('Decelerating'), Array(6).fill('Dormant')), r);
    var eligibleCreators = D.trendCreators.filter(function (c) { return p === 'ig' ? c.ig : c.yt_; });
    var hooks = HOOKS[dash.category] || HOOKS_G, concepts = CONCEPTS[dash.category] || CONCEPTS_G;
    var trends = names.map(function (nm, i) {
      var st = stageBag[i % stageBag.length], posts, wow, score, avg;
      if (st === 'Accelerating') { posts = ri(r, 150, 900); wow = ri(r, 30, 120); score = ri(r, 55, 85); avg = ri(r, 400, 2400); }
      else if (st === 'Emerging') { posts = ri(r, 30, 1200); wow = ri(r, -10, 90); score = ri(r, 24, 54); avg = ri(r, 300, 1900); }
      else if (st === 'Peak') { posts = ri(r, 200, 900); wow = ri(r, -10, 30); score = ri(r, 22, 48); avg = ri(r, 250, 2500); }
      else if (st === 'Decelerating') { posts = ri(r, 60, 3600); wow = ri(r, -70, -12); score = ri(r, 5, 25); avg = ri(r, 150, 1800); }
      else { posts = ri(r, 0, 60); wow = ri(r, -80, 0); score = ri(r, 0, 10); avg = ri(r, 120, 3600); }
      var type = T.types[Math.floor(r() * T.types.length)];
      if (p === 'yt' && type === 'Audio') type = 'Format';
      var cr = Math.max(posts ? 1 : 0, Math.round(posts * rn(r, .55, .8)));
      var tc = shuffle(eligibleCreators, r).slice(0, 5).map(function (c) { return c.id; });
      return { id: 't' + i, name: nm, type: type, category: dash.category, stage: st, score: score, posts: posts, wow: wow, engGrowth: ri(r, -45, 140), creators: cr, avgEng: avg, totalEng: posts * avg, isNew: false, movedUp: false, topCreators: tc,
        hooks: shuffle(hooks, r).slice(0, 4), concepts: shuffle(concepts, r).slice(0, 3), paid: ri(r, 4, 34), mentions: 0 };
    });
    /* normalise volume so totals look like a real category */
    var tot = trends.reduce(function (s, t) { return s + t.posts; }, 0) || 1, target = ri(r, 14000, 20000), k = target / tot;
    trends.forEach(function (t) { t.posts = Math.round(t.posts * k); t.creators = Math.max(t.posts ? 1 : 0, Math.round(t.posts * rn(r, .5, .75))); t.totalEng = t.posts * t.avgEng; t.series = weeklySeries(r, t.stage, t.posts); });
    var em = trends.filter(function (t) { return t.stage === 'Emerging'; });
    em.slice(0, 2).forEach(function (t) { t.isNew = true; t.wow = null; });
    var ac = trends.filter(function (t) { return t.stage === 'Accelerating'; }); if (ac[0]) ac[0].movedUp = true;
    /* brand presence */
    var present = shuffle(trends.filter(function (t) { return t.stage !== 'Dormant'; }), r).slice(0, 4);
    present.forEach(function (t) { t.mentions = ri(r, 4, 26); });
    var bm = trends.reduce(function (s, t) { return s + t.mentions; }, 0);
    var all = (BRANDS[dash.category] || BRANDS_G).slice();
    if (all.indexOf(dash.brand) < 0) all.splice(4, 0, dash.brand); else { all.splice(all.indexOf(dash.brand), 1); all.splice(4, 0, dash.brand); }
    var shareArr = [34, 9, 6, 4, 0, 2.6, 2.1, 1.7, 1.4, 1.1, .9, .7, .6, .5, .4], restSum = 0;
    var brandsList = all.slice(0, 14).map(function (b, i) { var sh = i === 4 ? Math.max(1.5, +(bm / 2723 * 100 * 40).toFixed(1)) : shareArr[i] * rn(r, .85, 1.15); return { name: b, share: +sh.toFixed(1), you: b === dash.brand, trends: ri(r, 2, 14) }; });
    brandsList.sort(function (a, z) { return z.share - a.share; });
    brandsList.forEach(function (b, i) { b.rank = i + 1; });
    var you = brandsList.filter(function (b) { return b.you; })[0];
    var live = trends.filter(function (t) { return t.stage === 'Emerging' || t.stage === 'Accelerating' || t.stage === 'Peak'; });
    var missing = live.filter(function (t) { return !t.mentions; }).sort(function (a, z) { return z.score - a.score; });
    var f = (FORMATS[p]).map(function (x) { return { name: x[0], share: Math.max(2, x[1] + ri(r, -6, 6)) }; });
    var fs = f.reduce(function (s, x) { return s + x.share; }, 0); f.forEach(function (x) { x.share = +(x.share / fs * 100).toFixed(1); });
    var hookList = shuffle(hooks, r).map(function (h, i) { return { name: h, share: +(12.3 / Math.pow(i + 1, .78) * rn(r, .85, 1.1)).toFixed(1) }; }).sort(function (a, z) { return z.share - a.share; });
    var conceptList = shuffle(concepts, r).map(function (h, i) { return { name: h, share: +(5.2 / Math.pow(i + 1, .6) * rn(r, .85, 1.1)).toFixed(1) }; }).sort(function (a, z) { return z.share - a.share; });
    var states = shuffle(STATES, r).map(function (s, i) { return { name: s, pct: +(28.7 / Math.pow(i + 1, .85) * rn(r, .9, 1.1)).toFixed(1) }; }).sort(function (a, z) { return z.pct - a.pct; });
    var female = ri(r, 58, 84);
    var langs = shuffle(LANGS, r).map(function (l, i) { return { name: l, pct: +(46 / Math.pow(i + 1, 1.05) * rn(r, .9, 1.1)).toFixed(1) }; }).sort(function (a, z) { return z.pct - a.pct; });
    var tiers = [['Nano (<10K)', ri(r, 6, 14)], ['Micro (10K–100K)', ri(r, 28, 40)], ['Mid (100K–1M)', ri(r, 28, 38)], ['Macro (1M+)', ri(r, 10, 22)]];
    var ts = tiers.reduce(function (s, x) { return s + x[1]; }, 0);
    var creatorsAgg = {};
    trends.forEach(function (t) { t.topCreators.forEach(function (id, i) { var o = creatorsAgg[id] = creatorsAgg[id] || { id: id, trends: 0, posts: 0 }; o.trends++; o.posts += Math.max(1, Math.round(t.posts / (28 + i * 6))); }); });
    var topCreators = Object.keys(creatorsAgg).map(function (k) { return creatorsAgg[k]; }).sort(function (a, z) { return z.posts - a.posts; });
    return {
      dash: dash, trends: trends, brandsList: brandsList, you: you, missing: missing,
      brand: { mentions: bm, trendsPresent: present.length, rank: you.rank, of: ri(r, 240, 300), sov: you.share, present: present.sort(function (a, z) { return z.mentions - a.mentions; }) },
      playbook: { formats: f, paid: ri(r, 8, 26), hooks: hookList, concepts: conceptList },
      demo: { female: female, langs: langs.slice(0, 7), age: [['18–24', ri(r, 24, 36)], ['25–34', ri(r, 34, 46)], ['35–44', ri(r, 12, 20)], ['45+', ri(r, 3, 9)]], states: states.slice(0, 10) },
      creators: { featured: ri(r, 380, 520), posts: ri(r, 800, 1100), avgFollowers: ri(r, 600, 1400) * 1000, multi: ri(r, 28, 52), tiers: tiers.map(function (x) { return { name: x[0], pct: Math.round(x[1] / ts * 100) }; }), top: topCreators.slice(0, 36) },
      updated: new Date(D.today.getTime() - 12 * 864e5), detected: ri(r, 240, 300)
    };
  };

  /* a dashboard may cover up to 3 categories: build each one and merge the trends, creators and brand presence */
  var buildOne = T.build;
  T.build = function (dash) {
    var cats = dash.cats; if (!cats || cats.length < 2) return buildOne(dash);
    var parts = cats.map(function (c, i) { return buildOne(Object.assign({}, dash, { category: c, cats: null, id: dash.id + '#' + i })); });
    var base = parts[0], all = [], present = [], agg = {};
    parts.forEach(function (p, i) {
      p.trends.forEach(function (t) { t.id = 'c' + i + '_' + t.id; all.push(t); });
      present = present.concat(p.brand.present);
      p.creators.top.forEach(function (c) { var o = agg[c.id] = agg[c.id] || { id: c.id, trends: 0, posts: 0 }; o.trends += c.trends; o.posts += c.posts; });
    });
    base.dash = dash; base.trends = all;
    base.missing = all.filter(function (t) { return (t.stage === 'Emerging' || t.stage === 'Accelerating' || t.stage === 'Peak') && !t.mentions; }).sort(function (a, z) { return z.score - a.score; });
    base.brand = Object.assign({}, base.brand, { mentions: all.reduce(function (s, t) { return s + t.mentions; }, 0), trendsPresent: present.length, present: present.sort(function (a, z) { return z.mentions - a.mentions; }) });
    base.creators = Object.assign({}, base.creators, { top: Object.keys(agg).map(function (k) { return agg[k]; }).sort(function (a, z) { return z.posts - a.posts; }).slice(0, 36) });
    return base;
  };

  /* ---------- AI text (category-level; deterministic with a variant switch) ---------- */
  T.ai = function (d, variant) {
    variant = variant || 0;
    var tr = d.trends, byEng = tr.slice().sort(function (a, z) { return z.totalEng - a.totalEng; }), n = function (x) { return G.fmt.n(x); };
    var growth = tr.filter(function (t) { return t.wow != null && t.stage !== 'Dormant'; }).sort(function (a, z) { return z.engGrowth - a.engGrowth; });
    var drop = tr.filter(function (t) { return t.wow != null && t.posts > 100; }).sort(function (a, z) { return a.wow - z.wow; });
    var opp = tr.filter(function (t) { return t.stage === 'Emerging' || t.stage === 'Accelerating' || t.stage === 'Peak'; }).sort(function (a, z) { return z.score - a.score; });
    var cool = tr.filter(function (t) { return t.stage === 'Decelerating' && t.posts > 80; }).sort(function (a, z) { return z.posts - a.posts; });
    var dormantHi = tr.filter(function (t) { return t.stage === 'Dormant'; }).sort(function (a, z) { return z.avgEng - a.avgEng; });
    var b = d.dash.brand, cat = d.dash.category;
    var summary = [
      '“' + byEng[0].name + '” generated ' + G.fmt.full(byEng[0].totalEng) + ' engagements, the most in ' + cat + '.',
      '“' + growth[0].name + '” engagement grew ' + growth[0].engGrowth + '%, a clear surge in audience interest.',
      '“' + drop[0].name + '” posts fell ' + Math.abs(drop[0].wow) + '%, suggesting a shift away from this content.'
    ];
    var opps = opp.slice(0, 3).map(function (t, i) {
      return { title: (['Capitalise on ', 'Showcase ', 'Lean into '][(i + variant) % 3]) + t.name, text: '“' + t.name + '” is ' + (t.stage === 'Peak' ? 'at peak' : 'an ' + t.stage.toLowerCase()) + ' trend with ' + n(t.avgEng) + ' average engagement per post' + (t.wow != null ? ' and posts ' + (t.wow >= 0 ? 'up ' : 'down ') + Math.abs(t.wow) + '% week-on-week' : ' (new this period)') + '.', tags: [t.name].concat(opp[i + 3] ? [opp[i + 3].name] : []) };
    });
    var watch = cool.slice(0, 3).map(function (t) { return { title: t.name + ' is cooling', text: 'Posts are down ' + Math.abs(t.wow) + '% with ' + G.fmt.full(t.posts) + ' posts still in market — saturated and losing momentum. Avoid new spend here.' }; });
    if (!watch.length) watch.push({ title: 'No major cooling trends', text: 'Nothing with meaningful volume is decelerating in this range.' });
    var insight = '“' + opp[0].name + '” is ' + opp[0].stage.toLowerCase() + ' with ' + G.fmt.full(opp[0].posts) + ' posts, while “' + (opp[1] || opp[0]).name + '” generated ' + n((opp[1] || opp[0]).totalEng) + ' engagements. ' + cat + ' shows strong emerging potential, but ' + (cool[0] ? 'high-volume “' + cool[0].name + '” content is currently cooling.' : 'watch for saturation as volume builds.');
    var bp = d.brand, miss = d.missing.slice(0, 2);
    var recs = [];
    miss.forEach(function (t) { recs.push('Join “' + t.name + '”: it is ' + (t.stage === 'Peak' ? 'at peak' : 'an ' + t.stage.toLowerCase() + ' trend') + ' with an opportunity score of ' + t.score + '.'); });
    if (dormantHi[0]) recs.push('Revitalise “' + dormantHi[0].name + '”: dormant but with high average engagement (' + n(dormantHi[0].avgEng) + ').');
    var angles = [
      cool[0] ? 'Move budget from “' + cool[0].name + '” (down ' + Math.abs(cool[0].wow) + '%) into emerging formats.' : 'Rotate creative before fatigue sets in.',
      'Curate a ' + (opp[0] ? opp[0].name.toLowerCase() : 'seasonal') + ' collection with creator-led tutorials.',
      'Turn “' + d.playbook.hooks[0].name + '” into your default opening hook — it leads with ' + d.playbook.hooks[0].share + '% of listed hooks.',
      'Target regional audiences: ' + d.demo.states.slice(0, 2).map(function (s) { return s.name; }).join(' and ') + ' lead creator concentration.',
      'Brief micro creators first — they make up the biggest share of featured creators.',
      b + ' is missing from ' + d.missing.length + ' live trends; claim two this fortnight.'
    ];
    var rot = variant % angles.length; angles = angles.slice(rot).concat(angles.slice(0, rot));
    var presence = b + ' holds rank ' + bp.rank + ' in ' + cat + ' with ' + bp.mentions + ' mentions' + (bp.rank > 3 ? ', trailing the leaders significantly' : ', close to the leaders') + '.';
    return { summary: summary, opps: opps, watch: watch, insight: insight, presence: presence, recs: recs, angles: angles.slice(0, 6) };
  };

  /* ---------- dashboards ---------- */
  function mk(id, name, brand, platform, category, startAgo, status) {
    var end = new Date(D.today.getTime() - 17 * 864e5), start = new Date(end.getTime() - startAgo * 864e5);
    return { id: id, name: name, brand: brand, handle: '@' + brand.toLowerCase().replace(/[^a-z]/g, ''), platform: platform, category: category, start: start, end: end, upToDate: status === 'active', insights: true, status: status };
  }
  T.dashboards = [
    mk('tr_beauty_ig', 'Lumera | Beauty & Personal Care', 'Lumera', 'ig', 'Beauty & Personal Care', 35, 'active'),
    mk('tr_beauty_yt', 'Lumera | Beauty & Personal Care', 'Lumera', 'yt', 'Beauty & Personal Care', 35, 'active'),
    mk('tr_fashion_ig', 'Threadly | Fashion & Style', 'Threadly', 'ig', 'Fashion & Style', 35, 'active'),
    mk('tr_fashion_done', 'Threadly | Fashion & Style (Q2)', 'Threadly', 'ig', 'Fashion & Style', 90, 'completed')
  ];
  var cache = {};
  T.data = function (dash) { var k = dash.id + '|' + dash.platform; return cache[k] || (cache[k] = T.build(dash)); };
  T.persist = function () { G.store.set('tdash', T.dashboards.filter(function (d) { return d.custom; }).map(function (d) { return Object.assign({}, d); })); };
  (G.store.get('tdash', []) || []).forEach(function (d) { d.start = new Date(d.start); d.end = new Date(d.end); T.dashboards.unshift(d); });
  T.current = function () { var p = G.state.platform; return T.dashboards.filter(function (d) { return d.platform === p && d.status === 'active'; })[0] || T.dashboards[0]; };
})(window.G5 = window.G5 || {});
