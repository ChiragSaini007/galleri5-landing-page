/* Galleri5 dashboards — seeded demo dataset (fictional brands & creators; numbers are illustrative) */
(function (G) {
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  var R = mulberry(20261013);
  var rnd = function (a, b) { return a + R() * (b - a); };
  var ri = function (a, b) { return Math.round(rnd(a, b)); };
  var pick = function (arr, r) { return arr[Math.floor((r || R)() * arr.length)]; };
  var N = 90;
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var days = []; for (var i = N - 1; i >= 0; i--) { var d = new Date(today); d.setDate(d.getDate() - i); days.push(d); }
  var dow = [0.86, 0.95, 1.0, 1.04, 1.06, 1.12, 1.0];

  function series(base, o, r) {
    r = r || R; o = o || {};
    var out = [];
    for (var i = 0; i < N; i++) {
      var v = base * (1 + (o.trend || 0) * i / N) * dow[days[i].getDay()] * (1 + (r() - .5) * (o.noise == null ? .16 : o.noise));
      (o.spikes || []).forEach(function (s) { var dist = i - s[0]; if (dist >= 0 && dist < 4) v *= 1 + s[1] * Math.pow(.55, dist); });
      out.push(Math.max(0, v));
    }
    return out;
  }
  var ago = function (n) { return N - 1 - n; };

  /* ---------- brand ---------- */
  var brand = {
    name: 'Lumera', handle: '@lumera.beauty', ytHandle: '@LumeraBeauty', category: 'Skincare & Beauty', market: 'India',
    followers: { ig: 1840000, yt: 612000 }
  };
  function platDaily(kind) {
    var ig = kind === 'ig', k = ig ? 1 : .64;
    var views = series(410000 * k, { trend: ig ? .22 : .14, spikes: ig ? [[ago(11), .9]] : [[ago(5), .45]] });
    var er = series(ig ? 0.041 : 0.033, { noise: .12, trend: ig ? .05 : -.04 });
    var eng = views.map(function (v, i) { return v * er[i]; });
    var reach = views.map(function (v) { return v * (ig ? .66 : .72) * rnd(.97, 1.03); });
    var posts = series(ig ? 1.0 : .4, { noise: .6 }).map(function (v) { return Math.max(0, Math.floor(v + R())); });
    var posS = series(ig ? 71 : 66, { noise: .06 }), negS = series(ig ? 8 : 11, { noise: .2, spikes: ig ? [] : [[ago(5), .8]] });
    var d = { views: views, engagements: eng, reach: reach, posts: posts, pos: posS, neg: negS, followers: series(ig ? 1300 : 640, { noise: .35, trend: .2 }) };
    if (!ig) { d.watch = views.map(function (v) { return v * rnd(.0042, .0051); }); }
    return d;
  }
  brand.daily = { ig: platDaily('ig'), yt: platDaily('yt') };

  /* Brand Dashboard owns its own channel content: posts from the brand's handles, audience and hashtags. */
  var CAPTIONS = ['Morning skin routine', '3 mistakes with sunscreen', 'Ingredient breakdown', 'Pack with me', 'Behind the scenes at the lab', 'Customer reviews', 'Myth vs fact', 'Texture test', 'Festive gifting ideas', 'Q&A with our dermat', 'Before and after', 'Weekend reset ritual'];
  function ownContent(name, k, tags) {
    var r = mulberry(hash('own:' + name)), posts = [], pr = function (a, b) { return a + r() * (b - a); };
    var fm = { ig: [['Reel', .55], ['Carousel', .2], ['Static', .17], ['Story', .08]], yt: [['Short', .5], ['Video', .42], ['Live', .08]] };
    ['ig', 'yt'].forEach(function (p) {
      var n = p === 'ig' ? 74 : 34, avg = (p === 'ig' ? 60000 : 38000) * k;
      for (var i = 0; i < n; i++) {
        var x = r(), acc = 0, f = fm[p][0][0]; for (var j = 0; j < fm[p].length; j++) { acc += fm[p][j][1]; if (x <= acc) { f = fm[p][j][0]; break; } }
        var boost = (f === 'Reel' || f === 'Short') ? 1.5 : (f === 'Story' || f === 'Live') ? .6 : 1;
        var views = Math.round(avg * pr(.35, 2.6) * boost), er = +(pr(1.6, 7.4) * (f === 'Carousel' ? 1.25 : 1)).toFixed(2), eng = Math.round(views * er / 100);
        var d = days[Math.floor(r() * N)];
        var tg = shuffle(tags, r).slice(0, 1 + Math.floor(r() * 2));
        posts.push({ platform: p, format: f, title: CAPTIONS[Math.floor(r() * CAPTIONS.length)], views: views, likes: Math.round(eng * .8), comments: Math.round(eng * .07), shares: Math.round(eng * .13), er: er, date: d, tags: tg });
      }
    });
    function aud(female) { return { female: female, age: { '13-17': Math.round(pr(2, 7)), '18-24': Math.round(pr(30, 46)), '25-34': Math.round(pr(30, 42)), '35-44': Math.round(pr(8, 16)), '45+': Math.round(pr(2, 7)) }, cities: shuffle(cities, r).slice(0, 5).map(function (c, i) { return { city: c, pct: Math.round(26 / (i + 1.3)) }; }) }; }
    return { posts: posts, audience: { ig: aud(Math.round(pr(64, 84))), yt: aud(Math.round(pr(52, 74))) }, hashtags: tags };
  }

  /* a different brand: seeded, scaled so it looks like its own business */
  function makeBrand(name, o) {
    o = o || {};
    var r = mulberry(hash('brand:' + name)), k = .3 + r() * 2.1, rr = function (a, b) { return a + r() * (b - a); };
    function pd(kind) {
      var ig = kind === 'ig', kk = (ig ? 1 : .64) * k;
      var views = series(410000 * kk, { trend: rr(.05, .3), spikes: [[ago(Math.round(rr(4, 14))), rr(.4, .9)]] }, r);
      var er = series((ig ? 0.041 : 0.033) * rr(.7, 1.3), { noise: .12, trend: rr(-.05, .06) }, r);
      var d = { views: views, engagements: views.map(function (v, i) { return v * er[i]; }), reach: views.map(function (v) { return v * (ig ? .66 : .72) * rr(.97, 1.03); }),
        posts: series((ig ? 1.0 : .4) * Math.max(.5, k), { noise: .6 }, r).map(function (v) { return Math.max(0, Math.floor(v + r())); }),
        pos: series(rr(60, 76), { noise: .06 }, r), neg: series(rr(6, 14), { noise: .2 }, r), followers: series((ig ? 1300 : 640) * k, { noise: .35, trend: .2 }, r) };
      if (!ig) d.watch = views.map(function (v) { return v * rr(.0042, .0051); });
      return d;
    }
    var tgs = (o.tags && o.tags.length) ? o.tags : ['#' + name.replace(/[^A-Za-z0-9]/g, ''), '#' + name.replace(/[^A-Za-z0-9]/g, '') + 'India'];
    var oc2 = ownContent(name, k, tgs);
    return { posts: oc2.posts, audience: oc2.audience, hashtags: tgs, name: name, handle: o.handle || '@' + name.toLowerCase().replace(/[^a-z0-9]/g, ''), ytHandle: o.yt || '@' + name.replace(/[^A-Za-z0-9]/g, ''), category: o.category || 'Consumer brand', market: 'India', followers: { ig: Math.round(1840000 * k), yt: Math.round(612000 * k) }, daily: { ig: pd('ig'), yt: pd('yt') } };
  }

  /* ---------- creators ---------- */
  var cities = ['Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Pune', 'Kolkata', 'Chennai', 'Ahmedabad', 'Jaipur', 'Lucknow'];
  var genres = ['Skincare', 'Makeup', 'Haircare', 'Fragrance', 'Wellness', 'Lifestyle', 'Fashion', 'Grooming'];
  var interests = ['Ingredient science', 'Budget beauty', 'Luxury', 'Clean beauty', 'K-beauty', 'Ayurveda', 'Fitness', 'Travel', 'Parenting', 'Food'];
  var tones = ['#F5C400', '#C77DFF', '#FF8A5C', '#6AA8FF', '#4FBF7A', '#FF6FA8', '#7FE0D1', '#E9B949'];
  function rnd2(r, a, b) { return a + r() * (b - a); }
  function ri2(r, a, b) { return Math.round(a + r() * (b - a)); }
  function shuffle(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* Every dashboard owns its creator pool: names, handles and numbers never repeat across dashboards. */
  function buildPool(prefix, seedBase, fnames, lnames, collabs) {
    var out = [];
    for (var c = 0; c < fnames.length; c++) {
      var rr = mulberry(seedBase + c * 31);
      var f = fnames[c], l = lnames[(c * 5) % lnames.length];
      var hasIG = rr() > .08, hasYT = rr() > .35 || !hasIG;
      var tier = rr();
      var igF = hasIG ? Math.round(Math.pow(10, 4.1 + tier * 2.35) * (0.8 + rr() * .4)) : 0;
      var ytF = hasYT ? Math.round(Math.pow(10, 3.9 + rr() * 2.35)) : 0;
      var igER = +(rnd2(rr, 1.4, 7.2) * (igF > 500000 ? .6 : 1)).toFixed(2);
      var ytER = +(rnd2(rr, 1.2, 5.6)).toFixed(2);
      var main = hasIG ? igF : ytF;
      var g = pick(genres, rr), g2 = pick(genres, rr);
      var fe = Math.round(rnd2(rr, 52, 91));
      out.push({
        id: prefix + c, name: f + ' ' + l, handle: f.toLowerCase() + '.' + l.toLowerCase().slice(0, 4), yt: f + l + 'TV',
        tone: tones[c % tones.length], genres: g === g2 ? [g] : [g, g2], interests: [pick(interests, rr), pick(interests, rr)].filter(function (x, i, a) { return a.indexOf(x) === i; }),
        city: pick(cities, rr), gender: rr() > .28 ? 'Female' : 'Male',
        ig: hasIG ? { followers: igF, er: igER, avgViews: Math.round(igF * rnd2(rr, .12, .55)), reelsShare: ri2(rr, 40, 88), posts30: ri2(rr, 6, 28) } : null,
        yt_: hasYT ? { subs: ytF, er: ytER, avgViews: Math.round(ytF * rnd2(rr, .08, .4)), shortsShare: ri2(rr, 10, 75), uploads30: ri2(rr, 2, 14) } : null,
        audience: { female: fe, age: { '13-17': ri2(rr, 3, 9), '18-24': ri2(rr, 28, 48), '25-34': ri2(rr, 28, 42), '35-44': ri2(rr, 8, 16), '45+': ri2(rr, 2, 7) }, cities: shuffle(cities, rr).slice(0, 4).map(function (x, i) { return { city: x, pct: Math.round(30 / (i + 1.4)) }; }), india: ri2(rr, 78, 96) },
        fit: ri2(rr, 52, 97), authenticity: ri2(rr, 62, 98), paidShare: ri2(rr, 8, 60),
        mentions: { lumera: rr() > .75 ? ri2(rr, 1, 4) : 0, rivals: ri2(rr, 0, 6) },
        cost: Math.round(main * rnd2(rr, .011, .026) / 1000) * 1000 + 3000,
        collabs: shuffle(collabs, rr).slice(0, ri2(rr, 1, 4))
      });
    }
    out.forEach(function (c) {
      var m = (c.ig ? c.ig.avgViews : 0) + (c.yt_ ? c.yt_.avgViews : 0);
      c.cpv = +(c.cost / Math.max(m, 1)).toFixed(2);
      c.emv = Math.round(m * 0.22 * (c.fit / 80) / 1000) * 1000;
      c.roi = +(c.emv / c.cost).toFixed(1);
      c.reach = (c.ig ? c.ig.followers : 0) + (c.yt_ ? c.yt_.subs : 0);
    });
    out.sort(function (a, b) { return b.fit - a.fit; });
    return out;
  }
  var LN_A = ['Kapoor', 'Mehta', 'Rao', 'Sethi', 'Nair', 'Bose', 'Iyer', 'Malhotra', 'Gill', 'Khanna', 'Bhatt', 'Das', 'Joshi', 'Menon', 'Saxena', 'Verma'];
  var FN_A = ['Aanya', 'Rhea', 'Kabir', 'Meera', 'Ishaan', 'Tara', 'Vivaan', 'Naina', 'Arjun', 'Sanya', 'Dev', 'Zoya', 'Kiara', 'Reyansh', 'Anika', 'Veer', 'Myra', 'Aarav', 'Diya', 'Rohan', 'Pari', 'Samar', 'Ira', 'Neil', 'Sia', 'Yash', 'Tanvi', 'Om', 'Riya', 'Karan', 'Mahi', 'Aditya', 'Navya', 'Ayaan', 'Esha', 'Krish'];
  /* Creator Discovery pool */
  var creators = buildPool('c', 1000, FN_A, LN_A, ['Kinfolk Labs', 'Sundari', 'Mira Naturals', 'Haloe', 'Tulsi & Co', 'Glowforge', 'Rootwell']);
  /* Campaign Insights pool */
  var campCreators = buildPool('k', 5000, ['Aditi', 'Bhavna', 'Chetan', 'Deepa', 'Farhan', 'Gauri', 'Harsh', 'Indu', 'Jatin', 'Kriti', 'Lavanya', 'Mohit', 'Nandini', 'Omkar', 'Pranav', 'Qadir', 'Ruchi', 'Sahil', 'Trisha', 'Uday', 'Varsha', 'Wasim', 'Yamini', 'Zeba'], ['Agarwal', 'Banerjee', 'Chopra', 'Desai', 'Fernandes', 'Ghosh', 'Hegde', 'Kulkarni'], ['Campaign partner']);
  /* Competitor Insights pool (creators the rivals work with) */
  var rivalCreators = buildPool('r', 9000, ['Abhay', 'Bela', 'Chirag', 'Disha', 'Eshan', 'Falak', 'Girish', 'Hina', 'Imran', 'Jhanvi', 'Kunal', 'Lata', 'Manav', 'Nisha', 'Ojas', 'Palak', 'Rajat', 'Simran', 'Tarun', 'Urvi', 'Vikram', 'Yuvraj', 'Zainab', 'Anjali'], ['Pillai', 'Reddy', 'Shetty', 'Trivedi', 'Ahuja', 'Bajaj', 'Chandra', 'Dutta'], ['Rival partner']);
  /* Topic Insights pool (handles driving a topic) */
  var topicCreators = buildPool('t', 13000, ['Amit', 'Bharti', 'Charu', 'Dhruv', 'Ekta', 'Faisal', 'Gunjan', 'Hemant', 'Ishita', 'Jay', 'Kajal', 'Lakshay', 'Mansi', 'Nitin', 'Ojal', 'Preeti', 'Raghav', 'Sneha', 'Tushar', 'Uma', 'Vedant', 'Wamika', 'Yogesh', 'Zeenat'], ['Arora', 'Basu', 'Chauhan', 'Dixit', 'Eapen', 'Goel', 'Hooda', 'Jain'], ['Topic voice']);
  /* Trend Insights pool (creators featured in trends) */
  var trendCreators = buildPool('p', 17000, ['Akash', 'Bindu', 'Chaitra', 'Dinesh', 'Eva', 'Firoz', 'Gita', 'Hriday', 'Isha', 'Jai', 'Komal', 'Lokesh', 'Mira', 'Naman', 'Pooja', 'Rahul', 'Shruti', 'Tej', 'Usha', 'Vihan', 'Yami', 'Zubin', 'Ananya', 'Bhumi', 'Charvi', 'Devika', 'Eklavya', 'Fatima', 'Gagan', 'Harini', 'Ivan', 'Jiya', 'Kartik', 'Leela', 'Mihir', 'Nupur'], ['Kohli', 'Lal', 'Mishra', 'Nayak', 'Oberoi', 'Patil', 'Qureshi', 'Rawat'], ['Trend voice']);
  var cById = {};
  [creators, campCreators, rivalCreators, topicCreators, trendCreators].forEach(function (pool) { pool.forEach(function (c) { cById[c.id] = c; }); });

  var LUMERA_TAGS = ['#LumeraBeauty', '#MyLumeraRitual', '#SkinFirst', '#BeforeAfterBeauty', '#LumeraLab'];
  var oc = ownContent('Lumera', 1, LUMERA_TAGS);
  brand.posts = oc.posts; brand.audience = oc.audience; brand.hashtags = LUMERA_TAGS;

  /* ---------- campaigns ---------- */
  var fmts = { ig: ['Reel', 'Static', 'Carousel', 'Story'], yt: ['Short', 'Video', 'Integration'] };
  function buildCampaign(name, o) {
    var honest = !!o.honest; /* honest = user-created: delivery comes only from days actually elapsed, never scaled to the target */
    var seed = hash(honest ? 'u:' + (o.id || name) : name + (o.seed || '')), r = mulberry(seed);
    var len = o.len || 28, plats = o.platforms || ['ig', 'yt'];
    var pool = shuffle(campCreators, r).slice(0, o.creators || 8);
    var posts = [], cr = [];
    var start = new Date(today); start.setDate(start.getDate() - (o.startAgo != null ? o.startAgo : 20));
    var end = new Date(start); end.setDate(end.getDate() + len);
    var elDays = Math.floor((today - start) / 864e5); /* whole days since tracking began */
    pool.forEach(function (c) {
      if (honest && elDays < 1) return; /* first data arrives after the first day */
      var n = 0, v = 0, e = 0, ig = 0, yt = 0;
      plats.forEach(function (p) {
        var prof = p === 'ig' ? c.ig : c.yt_; if (!prof) return;
        var cnt = ri2(r, 1, 3);
        for (var i = 0; i < cnt; i++) {
          var views = Math.round(prof.avgViews * rnd2(r, .5, 2.4)), eng = Math.round(views * (prof.er / 100) * rnd2(r, .6, 1.4));
          var dt = new Date(start); dt.setDate(dt.getDate() + ri2(r, 0, honest ? Math.min(len, elDays) : Math.min(len, 20))); if (dt > today) dt = new Date(today.getTime() - ri2(r, 0, 3) * 864e5);
          posts.push({ creator: c.id, platform: p, format: pick(fmts[p], r), views: views, likes: Math.round(eng * .82), comments: Math.round(eng * .06), shares: Math.round(eng * .12), er: +(eng / views * 100).toFixed(2), date: dt, paid: r() > .35 });
          n++; v += views; e += eng; if (p === 'ig') ig += views; else yt += views;
        }
      });
      if (n) cr.push({ id: c.id, posts: n, views: v, eng: e, er: +(e / v * 100).toFixed(2), cost: Math.round(c.cost * n * .8 / 1000) * 1000, ig: ig, yt: yt });
    });
    if (o.goalViews && !honest) { /* the brand set a target: demo delivery is scaled to it so pacing stays meaningful */
      var tv0 = posts.reduce(function (s, p) { return s + p.views; }, 0) || 1, kk = o.goalViews * (o.pacing || 1.02) / tv0;
      posts.forEach(function (p) { p.views = Math.round(p.views * kk); p.likes = Math.round(p.likes * kk); p.comments = Math.round(p.comments * kk); p.shares = Math.round(p.shares * kk); });
      cr.forEach(function (x) { x.views = Math.round(x.views * kk); x.eng = Math.round(x.eng * kk); x.ig = Math.round(x.ig * kk); x.yt = Math.round(x.yt * kk); });
    }
    if (honest) { /* spend = the budget entered, released over the campaign; no budget means no invented costs */
      var spShare = Math.min(1, Math.max(0, elDays / len)), np = posts.length || 1;
      cr.forEach(function (x) { x.cost = o.budget ? Math.round(o.budget * spShare * x.posts / np) : 0; });
    }
    cr.forEach(function (x) { x.cpv = x.cost ? +(x.cost / x.views).toFixed(2) : 0; x.roi = x.cost ? +(x.views * 0.22 / x.cost).toFixed(1) : 0; });
    posts.sort(function (a, b) { return b.views - a.views; });
    var totalViews = posts.reduce(function (s, p) { return s + p.views; }, 0);
    var goal = o.goalViews || (honest ? 0 : Math.round(totalViews / ((o.pacing || 1.05) * rnd2(r, .97, 1.03)) / 10000) * 10000);
    var elapsed = Math.max(0, Math.min(1, (today - start) / (end - start)));
    var daily = []; var k = 0; var wts = [];
    if (honest) { /* daily series is the real post dates, nothing after today */
      for (var d0 = 0; d0 <= len; d0++) daily.push(0);
      posts.forEach(function (p) { var di = Math.max(0, Math.min(len, Math.round((p.date - start) / 864e5))); daily[di] += p.views; });
    } else {
    for (var i = 0; i <= len; i++) { wts.push(Math.exp(-i / 9) * rnd2(r, .7, 1.3) + .15); }
    var wsum = wts.reduce(function (a, b) { return a + b; }, 0);
    for (var j = 0; j <= len; j++) { daily.push(Math.round(totalViews * wts[j] / wsum)); }
    }
    var budget = honest ? (o.budget || 0) : cr.reduce(function (s, x) { return s + x.cost; }, 0);
    return {
      id: o.id || ('cmp_' + seed.toString(36)), name: name, status: o.status || 'active', platforms: plats,
      start: start, end: end, hashtags: o.hashtags || ['#' + name.toLowerCase().replace(/[^a-z0-9]+/g, '')], handles: o.handles || ['@lumera.beauty'],
      budget: budget, hasBudget: honest ? !!o.budget : true, honest: honest, goalType: o.goal || 'views', goalViews: goal, hasTarget: honest ? !!o.goalViews : true, creators: cr, posts: posts, daily: daily, elapsed: elapsed, brand: o.brand || 'Lumera',
      sentiment: { pos: ri2(r, 64, 82), neu: ri2(r, 10, 20), neg: ri2(r, 3, 12) },
      links: { clicks: Math.round(totalViews * rnd2(r, .0055, .011)), atc: Math.round(totalViews * rnd2(r, .0009, .0021)), orders: Math.round(totalViews * rnd2(r, .00022, .0006)) },
      audience: { female: ri2(r, 62, 84), age: { '18-24': ri2(r, 30, 46), '25-34': ri2(r, 30, 42), '35-44': ri2(r, 8, 16), '45+': ri2(r, 3, 8) }, cities: shuffle(cities, r).slice(0, 5).map(function (x, i) { return { city: x, pct: Math.round(28 / (i + 1.3)) }; }) },
      comments: shuffle(['Need this routine!', 'Finally something that works on oily skin', 'Price is a bit high honestly', 'Where can I buy it?', 'Texture looks amazing', 'Tried it — broke me out 😕', 'Love the packaging', 'Is it fragrance free?', 'Sold out everywhere!', 'Not sure about the ad tag, feels forced'], r).slice(0, 6),
      log: o.log || [], created: new Date(start.getTime() - 5 * 864e5),
      seedRoster: o.roster ? pool.slice(0, o.roster).map(function (x) { return x.id; }) : null /* creators lined up before any post exists */
    };
  }
  var campaigns = [
    buildCampaign('Glow Serum Launch', { id: 'cmp_glow', hashtags: ['#GlowWithLumera', '#LumeraSerum'], creators: 10, startAgo: 18, len: 30, platforms: ['ig'], pacing: .78 }),
    buildCampaign('Monsoon SPF Push', { id: 'cmp_spf', hashtags: ['#SPFEveryDay', '#LumeraSPF'], creators: 8, startAgo: 9, len: 21, platforms: ['ig'], pacing: 1.1 }),
    buildCampaign('Diwali Gift Edit', { id: 'cmp_diwali', hashtags: ['#LumeraDiwali'], creators: 9, startAgo: 4, len: 24, status: 'active', platforms: ['yt'], pacing: 1.2 }),
    buildCampaign('Haircare Reset', { id: 'cmp_hair', hashtags: ['#HairResetWithLumera'], creators: 7, startAgo: 70, len: 28, status: 'completed', platforms: ['ig'], pacing: 1.0 }),
    buildCampaign('Retail Store Launch Delhi', { id: 'cmp_store', hashtags: ['#LumeraDelhi'], creators: 6, startAgo: 52, len: 14, status: 'completed', platforms: ['ig'], pacing: 1.05 }),
    buildCampaign('Creator Summit Series', { id: 'cmp_summit', hashtags: ['#LumeraLive'], creators: 6, startAgo: 40, len: 20, status: 'completed', platforms: ['yt'], pacing: .95 }),
    /* demo scenarios with no target: 1 already finished, 2 not launched yet, 3 and 4 running */
    buildCampaign('Winter Wedding Edit (past campaign)', { id: 'cmp_demo_past', honest: true, hashtags: ['#LumeraWedding'], handles: ['@lumera.beauty'], creators: 7, startAgo: 48, len: 21, status: 'completed', platforms: ['ig'], budget: 400000, goal: 'views' }),
    buildCampaign('Valentine Gifting (before launch)', { id: 'cmp_demo_pre', honest: true, hashtags: ['#LumeraLove'], handles: ['@lumera.beauty'], creators: 6, roster: 6, startAgo: -9, len: 21, platforms: ['ig'], goal: 'views' }),
    buildCampaign('Winter Skin Barrier (running, no budget)', { id: 'cmp_demo_run', honest: true, hashtags: ['#LumeraBarrier'], handles: ['@lumera.beauty'], creators: 8, startAgo: 11, len: 28, platforms: ['ig'], goal: 'eng' }),
    buildCampaign('Creator Summit 2 (running, YouTube)', { id: 'cmp_demo_yt', honest: true, hashtags: ['#LumeraLive2'], handles: ['@lumera.beauty'], creators: 6, startAgo: 15, len: 30, platforms: ['yt'], budget: 250000, goal: 'views' })
  ];
  campaigns.forEach(function (c) { if (c.honest) { c.log = [{ t: c.created, text: 'Campaign created', who: 'You' }, { t: c.start, text: (c.start > today ? 'Tracking starts for ' : 'Tracking started for ') + c.hashtags.join(', '), who: 'System' }]; return; } c.log = [{ t: c.created, text: 'Campaign created', who: 'You' }, { t: c.start, text: 'Tracking started for ' + c.hashtags.join(', '), who: 'System' }, { t: new Date(c.start.getTime() + 3 * 864e5), text: c.creators.length + ' creators linked', who: 'You' }]; });

  /* ---------- competitors ---------- */
  var rivals = [
    { name: 'Auréa', color: '#FF8A5C', ig: 1420000, yt: 380000 },
    { name: 'Nuvo Skin', color: '#6AA8FF', ig: 960000, yt: 790000 },
    { name: 'Petal & Co', color: '#4FBF7A', ig: 2210000, yt: 240000 }
  ];
  function buildCompetitor(name, o) {
    var seed = hash(name), r = mulberry(seed);
    var brands = [{ name: (o.you && o.you.name) || 'Lumera', color: '#F5C400', you: true, ig: (o.you && o.you.ig) || 1840000, yt: (o.you && o.you.yt) || 612000 }].concat((o.rivals || rivals).map(function (x) { return Object.assign({}, x); }));
    var plats = o.platforms || ['ig', 'yt'];
    brands.forEach(function (b, bi) {
      b.daily = {};
      plats.forEach(function (p) {
        var base = (p === 'ig' ? 360000 : 220000) * (b.you ? 1 : rnd2(r, .7, 1.5));
        var v = series(base, { trend: rnd2(r, -.08, .25), spikes: bi === 2 && p === 'ig' ? [[ago(4), 1.1]] : [] }, r);
        var erS = series((p === 'ig' ? .038 : .03) * (b.you ? 1.08 : rnd2(r, .8, 1.15)), { noise: .15 }, r); b.daily[p] = { views: v, er: erS, engagements: v.map(function (x, i) { return x * erS[i]; }), posts: series((p === 'ig' ? .9 : .35) * (b.you ? 1 : rnd2(r, .5, 1.4)), { noise: .6 }, r).map(function (x) { return Math.max(0, Math.floor(x + r())); }), pos: series(b.you ? 71 : rnd2(r, 62, 76), { noise: .06 }, r), neg: series(b.you ? 8 : rnd2(r, 6, 15), { noise: .2 }, r) };
      });
      b.top = shuffle(rivalCreators, r).slice(0, 5).map(function (c) { var paid = ri2(r, 12, 78); return { id: c.id, paid: paid, organic: 100 - paid, views: ri2(r, 400, 4200) * 1000, er: +(rnd2(r, 1.8, 6.2)).toFixed(2), posts: ri2(r, 2, 14), overlap: !b.you && r() > .6 }; });
      b.posts = []; for (var k = 0; k < 6; k++) { var pl = plats[k % plats.length]; b.posts.push({ platform: pl, format: pick(fmts[pl], r), views: ri2(r, 120, 2600) * 1000, er: +(rnd2(r, 1.5, 7)).toFixed(2), theme: pick(['Launch', 'Tutorial', 'Offer', 'UGC', 'Founder story', 'Before/After'], r), paid: r() > .4, ago: ri2(r, 1, 28) }); }
      b.posts.sort(function (x, y) { return y.views - x.views; });
      b.launches = [{ ago: ri2(r, 2, 12), text: b.you ? 'Hero serum relaunch' : 'New ' + pick(['serum', 'sunscreen', 'hair oil', 'body lotion'], r) + ' drop' }, { ago: ri2(r, 14, 30), text: pick(['Festive gifting hamper', 'Influencer meet-up', 'Sitewide 20% off', 'Dermat collaboration'], r) }];
    });
    var sov = brands.map(function (b) { var s = 0; plats.forEach(function (p) { s += b.daily[p].views.slice(-30).reduce(function (a, x) { return a + x; }, 0); }); return s; });
    var tot = sov.reduce(function (a, b) { return a + b; }, 0);
    brands.forEach(function (b, i) { b.sov = +(sov[i] / tot * 100).toFixed(1); });
    return { id: o.id || ('cmpt_' + seed.toString(36)), name: name, category: o.category || 'Skincare & Beauty', upToDate: (o.status || 'active') === 'active' && !o.end, platforms: plats, status: o.status || 'active', start: o.start || new Date(today.getTime() - 30 * 864e5), end: o.end || new Date(today.getTime() + 30 * 864e5), brands: brands, groups: o.groups || [{ name: 'Skincare', tags: ['#serum', '#skincareindia'] }, { name: 'Launches', tags: ['#newlaunch', '@auréa.in'] }], created: new Date(today.getTime() - 35 * 864e5) };
  }
  var competitors = [
    buildCompetitor('Lumera vs Auréa vs Nuvo', { id: 'cmpt_main', platforms: ['ig'] }),
    buildCompetitor('Serum category — Q4', { id: 'cmpt_serum', platforms: ['ig'], rivals: rivals.slice(0, 2), category: 'Serums & Treatments' }),
    buildCompetitor('YouTube creator war-room', { id: 'cmpt_yt', platforms: ['yt'], rivals: rivals.slice(1) }),
    buildCompetitor('Sunscreen showdown', { id: 'cmpt_spf', platforms: ['ig'], rivals: [rivals[1], rivals[2]], category: 'Sun care', groups: [{ name: 'SPF', tags: ['#sunscreen', '#spfeveryday'] }, { name: 'Handles', tags: ['@nuvoskin', '@petalandco'] }] }),
    buildCompetitor('Hair care rivals — Q3', { id: 'cmpt_hair', platforms: ['yt'], status: 'completed', category: 'Hair care', start: new Date(today.getTime() - 150 * 864e5), end: new Date(today.getTime() - 60 * 864e5), groups: [{ name: 'Oils', tags: ['#hairoil', '#rosemaryoil'] }, { name: 'Handles', tags: ['@aurea.in'] }] }),
    buildCompetitor('Festive gifting watch — 2025', { id: 'cmpt_gift', platforms: ['yt'], status: 'completed', category: 'Gifting', rivals: rivals.slice(0, 2), start: new Date(today.getTime() - 330 * 864e5), end: new Date(today.getTime() - 270 * 864e5), groups: [{ name: 'Gifting', tags: ['#giftingideas', '#diwaligifts'] }] })
  ];

  /* ---------- topics ---------- */
  function buildTopic(name, o) {
    var seed = hash(name), r = mulberry(seed);
    var len = N;
    var vol = { ig: series(rnd2(r, 60000, 130000), { trend: rnd2(r, .1, .5), spikes: [[ago(ri2(r, 6, 20)), .7]] }, r), yt: series(rnd2(r, 30000, 80000), { trend: rnd2(r, 0, .3), spikes: [[ago(ri2(r, 3, 12)), .5]] }, r) };
    var themes = shuffle(o.themes, r).map(function (t, i) { return { name: t, share: Math.max(4, Math.round(26 / (i + 1.2))), growth: ri2(r, -18, 64), sentiment: ri2(r, 48, 90) }; });
    var handles = shuffle(topicCreators, r).slice(0, 14).map(function (c) {
      var posts = ri2(r, 1, 30), views = ri2(r, 300, 9000) * 1000, eng = Math.round(views * rnd2(r, .012, .06));
      return { id: c.id, platform: c.ig && (!c.yt_ || r() > .35) ? 'ig' : 'yt', eng: eng, likes: Math.round(eng * .72), comments: Math.round(eng * .08), shares: Math.round(eng * .2), views: views, reach: Math.round(views * .6), posts: posts };
    }).sort(function (a, b) { return b.eng - a.eng; });
    return {
      id: o.id || ('top_' + seed.toString(36)), name: name, hashtags: o.hashtags, keywords: o.keywords || [name.toLowerCase()], platforms: o.platforms || ['ig', 'yt'], status: o.status || 'active',
      start: o.start || new Date(today.getTime() - 89 * 864e5), end: today, health: ri2(r, 66, 90) / 10, vol: vol, themes: themes, handles: handles,
      sentiment: { pos: ri2(r, 55, 78), neu: ri2(r, 14, 26), neg: ri2(r, 4, 14) },
      geo: shuffle(cities, r).slice(0, 6).map(function (x, i) { return { city: x, pct: Math.round(30 / (i + 1.2)) }; }),
      audience: { female: ri2(r, 60, 82), age: { '13-17': ri2(r, 3, 8), '18-24': ri2(r, 32, 46), '25-34': ri2(r, 28, 40), '35-44': ri2(r, 8, 16), '45+': ri2(r, 2, 6) } },
      brandsMentioned: shuffle(['Lumera', 'Dewdrop Labs', 'Pure Ritual', 'Kora Skin', 'Aloe & Ash', 'Velvet Root', 'Sunday Skin', 'Nilgiri Naturals'], r).slice(0, 5).map(function (b, i) { return { name: b, sov: Math.round(34 / (i + 1.3)) }; }),
      ai: o.ai
    };
  }
  var topics = [
    buildTopic('K-beauty', { id: 'top_kbeauty', platforms: ['ig'], hashtags: ['#kbeauty', '#koreanskincare', '#glassskin'], themes: ['Ingredient science', 'Glass skin routine', 'Price vs dupes', 'Sensitive skin', 'Sheet masks', 'Sunscreen layering', 'Dermat reactions', 'Fake product warnings'], ai: 'K-beauty continues to dominate education-led skincare content, driven by routine breakdowns and ingredient explainers. Audience trust is highest where creators show before/after and name actives. The main risk is dupe fatigue and counterfeit chatter. Recommended action: partner with 2-3 dermat-adjacent creators for an ingredient-led series and monitor counterfeit mentions weekly.' }),
    buildTopic('Sunscreen season', { id: 'top_spf', platforms: ['ig'], hashtags: ['#sunscreen', '#spfeveryday', '#whitecast'], themes: ['White cast', 'Reapplication hacks', 'Tinted SPF', 'Gym & sweat tests', 'Dermat debunks', 'Price per ml', 'Kids SPF'], ai: 'Sunscreen conversation is climbing ahead of summer with "white cast" as the single biggest friction theme. Tinted and gel formats are winning share. Opportunity: own the "no white cast on deeper skin tones" angle with creator swatch tests.' }),
    buildTopic('Hair fall', { id: 'top_hair', platforms: ['yt'], hashtags: ['#hairfall', '#hairgrowth', '#rosemaryoil'], themes: ['Rosemary oil', 'Scalp serums', 'Diet and hair', 'Salon vs home', 'Hormonal hair loss', 'Minoxidil debate'], ai: 'Hair fall talk is rising on YouTube long-form more than Instagram. Rosemary oil is the breakout theme with polarised sentiment. Opportunity: educational long-form with a trichologist; risk: unverified claims drawing negative comment threads.' })
  ];

  /* ---------- alerts catalogue ---------- */
  var catalog = [
    /* brand health */
    { id: 'sent_drop', group: 'Brand health', name: 'Sentiment drop', desc: 'Net sentiment falls by more than X points vs your 14-day baseline.', metric: 'Net sentiment', cond: 'drops by', val: 6, unit: 'pts', win: '24h', sev: 'warning', scope: 'brand', then: 'Review top negative comments and respond within the hour.' },
    { id: 'neg_spike', group: 'Brand health', name: 'Negative-mention spike', desc: 'Negative mentions jump above X× normal volume.', metric: 'Negative mentions', cond: 'exceeds', val: 2.5, unit: '× baseline', win: '6h', sev: 'critical', scope: 'brand', then: 'Open the mentions feed and check if the cause is a creator or a product issue.' },
    { id: 'health_drop', group: 'Brand health', name: 'Health score fall', desc: 'Brand health score drops below a floor.', metric: 'Health score', cond: 'falls below', val: 7, unit: '/10', win: 'daily', sev: 'warning', scope: 'brand', then: 'Read MIRO AI’s weekly diagnosis for the three biggest drivers.' },
    { id: 'crisis_kw', group: 'Brand health', name: 'Crisis keyword detected', desc: 'Words like “allergy”, “fake”, “recall”, “boycott” appear with your brand.', metric: 'Keyword hits', cond: 'appears ≥', val: 5, unit: 'mentions / hr', win: '1h', sev: 'critical', scope: 'brand', then: 'Loop in comms and legal; prepare a holding statement.' },
    { id: 'sov_drop', group: 'Brand health', name: 'Share of voice drop', desc: 'Your share of voice falls vs rivals.', metric: 'Share of voice', cond: 'drops by', val: 3, unit: 'pts / week', win: '7d', sev: 'warning', scope: 'brand', then: 'Check what the leading rival launched this week.' },
    { id: 'mention_surge', group: 'Brand health', name: 'Brand mention surge', desc: 'Mentions climb sharply — good or bad.', metric: 'Mentions', cond: 'rises by', val: 60, unit: '%', win: '24h', sev: 'info', scope: 'brand', then: 'Amplify the best post while the wave is up.' },
    { id: 'toxicity', group: 'Brand health', name: 'Comment toxicity rise', desc: 'Share of abusive or spam comments crosses a limit.', metric: 'Toxic comments', cond: 'exceeds', val: 8, unit: '%', win: '24h', sev: 'warning', scope: 'brand', then: 'Enable comment filters on the affected post.' },
    /* trend monitoring */
    { id: 'topic_spike', group: 'Trend monitoring', name: 'Topic volume spike', desc: 'A tracked topic jumps in conversation.', metric: 'Topic volume', cond: 'rises by', val: 40, unit: '%', win: '24h', sev: 'info', scope: 'topic', then: 'Brief creators on the topic while it’s hot.' },
    { id: 'new_tag', group: 'Trend monitoring', name: 'Emerging hashtag', desc: 'A new hashtag in your category crosses a volume threshold.', metric: 'Hashtag posts', cond: 'exceeds', val: 500, unit: 'posts / day', win: '24h', sev: 'info', scope: 'topic', then: 'Evaluate whether it fits your brand and shortlist creators already using it.' },
    { id: 'theme_rise', group: 'Trend monitoring', name: 'Rising theme', desc: 'A sub-theme inside a topic grows faster than its parent.', metric: 'Theme growth', cond: 'exceeds', val: 30, unit: '% week-on-week', win: '7d', sev: 'info', scope: 'topic', then: 'Add the theme to your content calendar.' },
    { id: 'audio_trend', group: 'Trend monitoring', name: 'Trending audio / format', desc: 'A Reels audio or Shorts format is spiking in your niche.', metric: 'Audio usage', cond: 'rises by', val: 100, unit: '%', win: '48h', sev: 'info', scope: 'topic', then: 'Ask 3 creators to use it within 48 hours — trends die fast.' },
    { id: 'season', group: 'Trend monitoring', name: 'Festival / season window', desc: 'Search interest for a seasonal moment starts climbing.', metric: 'Seasonal interest', cond: 'rises by', val: 25, unit: '%', win: '7d', sev: 'info', scope: 'topic', then: 'Lock creators and inventory before CPMs rise.' },
    { id: 'viral_post', group: 'Trend monitoring', name: 'Your post going viral', desc: 'Any of your posts gets X× its usual views in 24h.', metric: 'Post views', cond: 'exceeds', val: 4, unit: '× usual', win: '24h', sev: 'info', scope: 'brand', then: 'Boost it, pin the best comment and push stock alerts to the team.' },
    { id: 'trend_new', group: 'Trend monitoring', name: 'New trend in your category', desc: 'A new trend is detected in a category you track.', metric: 'New trends', cond: 'appears ≥', val: 1, unit: 'trend', win: '24h', sev: 'info', scope: 'topic', then: 'Open Trend Insights and decide whether to brief creators this week.' },
    { id: 'trend_stage', group: 'Trend monitoring', name: 'Trend moves into Accelerating', desc: 'A trend you follow graduates to the Accelerating stage.', metric: 'Lifecycle stage', cond: 'changes to', val: 1, unit: 'Accelerating', win: '7d', sev: 'info', scope: 'topic', then: 'Join now — accelerating trends reward early movers.' },
    { id: 'trend_missing', group: 'Trend monitoring', name: 'Missing from a live trend', desc: 'A rival is mentioned in a rising trend where you have no presence.', metric: 'Trend gap', cond: 'detected', val: 1, unit: 'trend', win: '7d', sev: 'warning', scope: 'competitor', then: 'See Live trends you’re missing from and brief 2–3 creators.' },
    { id: 'trend_cool', group: 'Trend monitoring', name: 'Trend you joined is cooling', desc: 'A trend you participate in moves to Decelerating.', metric: 'Lifecycle stage', cond: 'changes to', val: 1, unit: 'Decelerating', win: '7d', sev: 'warning', scope: 'topic', then: 'Shift remaining budget to an emerging trend.' },
    /* competitor tracking */
    { id: 'rival_launch', group: 'Competitor tracking', name: 'Rival campaign launch', desc: 'A tracked competitor starts a new creator push.', metric: 'Rival posts with new tag', cond: 'appears ≥', val: 5, unit: 'creator posts', win: '48h', sev: 'warning', scope: 'competitor', then: 'Open the teardown and decide whether to counter-program.' },
    { id: 'rival_sov', group: 'Competitor tracking', name: 'Rival share-of-voice surge', desc: 'A competitor’s share of voice jumps.', metric: 'Rival SOV', cond: 'rises by', val: 4, unit: 'pts', win: '7d', sev: 'warning', scope: 'competitor', then: 'See which creators drove the jump.' },
    { id: 'rival_viral', group: 'Competitor tracking', name: 'Rival viral post', desc: 'A competitor post passes a views threshold.', metric: 'Rival post views', cond: 'exceeds', val: 2000000, unit: 'views', win: '24h', sev: 'info', scope: 'competitor', then: 'Study the hook and format — this is free research.' },
    { id: 'rival_creator', group: 'Competitor tracking', name: 'Rival signs a top creator', desc: 'A creator in your shortlist posts paid content for a rival.', metric: 'Creator ↔ rival', cond: 'detected', val: 1, unit: 'event', win: '24h', sev: 'warning', scope: 'competitor', then: 'Check exclusivity clauses and re-rank your shortlist.' },
    { id: 'rival_cadence', group: 'Competitor tracking', name: 'Posting cadence change', desc: 'A rival’s weekly posting cadence changes sharply.', metric: 'Rival posts / week', cond: 'changes by', val: 50, unit: '%', win: '7d', sev: 'info', scope: 'competitor', then: 'Likely a launch window — watch the next 7 days.' },
    { id: 'rival_paid', group: 'Competitor tracking', name: 'Paid-vs-organic shift', desc: 'A rival’s paid share of content moves materially.', metric: 'Rival paid share', cond: 'shifts by', val: 15, unit: 'pts', win: '14d', sev: 'info', scope: 'competitor', then: 'They’re buying reach — expect auction pressure.' },
    { id: 'rival_offer', group: 'Competitor tracking', name: 'Rival offer / price mention', desc: 'Discount or price-cut language appears in rival content.', metric: 'Offer mentions', cond: 'appears ≥', val: 3, unit: 'posts', win: '24h', sev: 'info', scope: 'competitor', then: 'Decide on a price response before the weekend.' },
    /* campaign */
    { id: 'eng_spike', group: 'Campaign', name: 'Engagement spike', desc: 'Campaign engagement jumps above the daily norm.', metric: 'Engagement', cond: 'rises by', val: 50, unit: '%', win: '24h', sev: 'info', scope: 'campaign', then: 'Reply to top comments and re-share the winning post.' },
    { id: 'eng_drop', group: 'Campaign', name: 'Engagement drop', desc: 'Campaign engagement falls below the daily norm.', metric: 'Engagement', cond: 'drops by', val: 30, unit: '%', win: '24h', sev: 'warning', scope: 'campaign', then: 'Check if posts are live and the hashtags are intact.' },
    { id: 'pacing', group: 'Campaign', name: 'Pacing behind plan', desc: 'Views are behind the goal trajectory.', metric: 'Delivery vs plan', cond: 'falls below', val: 85, unit: '% of plan', win: 'daily', sev: 'warning', scope: 'campaign', then: 'Add creators or boost the best-performing posts.' },
    { id: 'went_live', group: 'Campaign', name: 'Creator went live', desc: 'A creator publishes their campaign content.', metric: 'Creator post', cond: 'detected', val: 1, unit: 'post', win: 'instant', sev: 'info', scope: 'campaign', then: 'Verify brief compliance and engage within the first hour.' },
    { id: 'missed', group: 'Campaign', name: 'Creator missed deadline', desc: 'A creator hasn’t posted by the agreed date.', metric: 'Pending posts', cond: 'overdue by', val: 1, unit: 'day', win: 'daily', sev: 'warning', scope: 'campaign', then: 'Nudge the creator or reassign the slot.' },
    { id: 'removed', group: 'Campaign', name: 'Post removed or archived', desc: 'A tracked post disappears or is archived.', metric: 'Tracked posts', cond: 'detected', val: 1, unit: 'event', win: 'instant', sev: 'critical', scope: 'campaign', then: 'Ask the creator why and request a repost.' },
    { id: 'cpv', group: 'Campaign', name: 'Cost-per-view above limit', desc: 'Blended CPV exceeds your ceiling.', metric: 'CPV', cond: 'exceeds', val: 0.9, unit: '₹ / view', win: 'daily', sev: 'warning', scope: 'campaign', then: 'Shift spend to creators with a better cost-vs-return score.' },
    { id: 'disclosure', group: 'Campaign', name: 'Disclosure missing', desc: 'A paid post lacks #ad / paid-partnership label.', metric: 'Compliance', cond: 'detected', val: 1, unit: 'post', win: 'instant', sev: 'critical', scope: 'campaign', then: 'Request an edit immediately — regulatory risk.' },
    { id: 'ending', group: 'Campaign', name: 'Campaign ending soon', desc: 'A campaign is within N days of its end date.', metric: 'Days left', cond: 'falls below', val: 3, unit: 'days', win: 'daily', sev: 'info', scope: 'campaign', then: 'Prepare the wrap-up report.' },
    { id: 'goal', group: 'Campaign', name: 'Goal milestone hit', desc: 'A campaign hits 50%, 75% or 100% of its views goal.', metric: 'Goal progress', cond: 'reaches', val: 100, unit: '%', win: 'instant', sev: 'info', scope: 'campaign', then: 'Share the win and consider extending.' },
    /* creator */
    { id: 'breakout', group: 'Creator', name: 'Breakout creator in niche', desc: 'A creator matching your filters grows unusually fast.', metric: 'Follower growth', cond: 'exceeds', val: 25, unit: '% / 30d', win: '30d', sev: 'info', scope: 'creator', then: 'Lock them early — before rates rise.' },
    { id: 'fake', group: 'Creator', name: 'Audience quality anomaly', desc: 'Follower or engagement patterns look inorganic.', metric: 'Authenticity score', cond: 'falls below', val: 60, unit: '/100', win: 'weekly', sev: 'warning', scope: 'creator', then: 'Pause outreach and review audience data.' },
    { id: 'cr_rival', group: 'Creator', name: 'Creator mentions a competitor', desc: 'A creator on your roster tags or praises a rival.', metric: 'Rival mentions', cond: 'appears ≥', val: 1, unit: 'mention', win: '24h', sev: 'warning', scope: 'creator', then: 'Check for conflicts with your campaign exclusivity.' },
    { id: 'cr_ctrl', group: 'Creator', name: 'Creator controversy', desc: 'Negative news or backlash around a creator you work with.', metric: 'Creator sentiment', cond: 'drops by', val: 20, unit: 'pts', win: '24h', sev: 'critical', scope: 'creator', then: 'Pause scheduled posts and review the brand-safety risk.' },
    /* AI visibility */
    { id: 'ai_share', group: 'AI visibility', name: 'AI share-of-answer drop', desc: 'Your share of AI assistant answers falls vs the previous period.', metric: 'Share of AI answers', cond: 'drops by', val: 3, unit: 'pts / week', win: '7d', sev: 'warning', scope: 'brand', then: 'Open LLM Insights and check which prompts you lost and which brand replaced you.' },
    { id: 'ai_claim', group: 'AI visibility', name: 'Inaccurate AI claim detected', desc: 'An AI assistant states something wrong about your brand, product, price or certifications.', metric: 'Inaccurate claims', cond: 'appears ≥', val: 1, unit: 'claims', win: 'daily', sev: 'critical', scope: 'brand', then: 'Publish a corrective FAQ and cite your certification pages so assistants pick it up.' },
    { id: 'ai_rival', group: 'AI visibility', name: 'Rival overtakes you in AI answers', desc: 'A competitor passes you in share of AI answers on any assistant.', metric: 'Rank in AI answers', cond: 'falls below', val: 2, unit: 'rank', win: 'weekly', sev: 'warning', scope: 'brand', then: 'See which category prompts the rival now wins and brief creators to cover them.' },
    /* reporting & data */
    { id: 'digest_d', group: 'Reporting & data', name: 'Daily brief', desc: 'A 60-second summary of yesterday, delivered every morning.', metric: 'Digest', cond: 'every day at', val: 9, unit: 'AM', win: 'daily', sev: 'info', scope: 'brand', then: 'Read the brief and act on the top item.' },
    { id: 'digest_w', group: 'Reporting & data', name: 'Weekly executive pulse', desc: 'One-page performance summary, ready to forward.', metric: 'Digest', cond: 'every Monday at', val: 9, unit: 'AM', win: 'weekly', sev: 'info', scope: 'brand', then: 'Forward to leadership.' },
    { id: 'sync', group: 'Reporting & data', name: 'Data sync failed', desc: 'A tracked profile could not be refreshed.', metric: 'Sync status', cond: 'detected', val: 1, unit: 'failure', win: 'instant', sev: 'warning', scope: 'brand', then: 'Reconnect the account or contact support.' },
    { id: 'private', group: 'Reporting & data', name: 'Tracked handle went private', desc: 'A tracked handle changes visibility or is renamed.', metric: 'Handle status', cond: 'detected', val: 1, unit: 'event', win: 'instant', sev: 'warning', scope: 'campaign', then: 'Update the tracking set.' }
  ];
  var catById = {}; catalog.forEach(function (c) { catById[c.id] = c; });

  var rel = function (mins) { return new Date(Date.now() - mins * 60000); };
  var inbox = [
    { id: 'e1', cat: 'neg_spike', sev: 'critical', title: 'Negative mentions 2.8× normal on YouTube', body: '“Broke me out” comments cluster under the Haircare Reset review video (412 comments in 3h).', platform: 'yt', t: rel(38), ch: ['email', 'whatsapp'], link: 'campaigns.html#c=cmp_hair', status: 'new' },
    { id: 'e2', cat: 'rival_sov', sev: 'warning', title: 'Petal & Co share of voice +5.1 pts this week', body: 'Driven by 9 Instagram creators posting under #PetalGlow. Overlap with 2 creators on your shortlist.', platform: 'ig', t: rel(190), ch: ['email'], link: 'competitors.html#d=cmpt_main', status: 'new' },
    { id: 'e3', cat: 'pacing', sev: 'warning', title: 'Glow Serum Launch is 22% behind plan', body: 'At current run-rate you land at 78% of the 12.4M views goal. Add 2 creators or boost top posts.', platform: 'ig', t: rel(420), ch: ['email', 'whatsapp'], link: 'campaigns.html#c=cmp_glow', status: 'new' },
    { id: 'e4', cat: 'audio_trend', sev: 'info', title: 'Trending Reels audio in skincare: +140% in 48h', body: '“get ready with me — glass skin” audio is used by 1,200 posts in India. 6 creators in your shortlist already use it.', platform: 'ig', t: rel(660), ch: ['email'], link: 'topics.html#t=top_kbeauty', status: 'seen' },
    { id: 'e5', cat: 'viral_post', sev: 'info', title: 'Your Reel by Aanya Kapoor is at 4.3× usual views', body: '1.9M views in 24h; 7.1% engagement rate. Consider boosting and pinning a comment.', platform: 'ig', t: rel(1130), ch: ['whatsapp'], link: 'campaigns.html#c=cmp_spf', status: 'seen' },
    { id: 'e6', cat: 'disclosure', sev: 'critical', title: 'Paid post missing disclosure — Monsoon SPF Push', body: 'Creator @rhea.seth posted a paid Reel without a paid-partnership label.', platform: 'ig', t: rel(1500), ch: ['email', 'whatsapp'], link: 'campaigns.html#c=cmp_spf', status: 'ack' },
    { id: 'e7', cat: 'sent_drop', sev: 'warning', title: 'YouTube net sentiment −7 pts vs baseline', body: 'Positive share down from 66% to 59%. Top negative theme: “price”.', platform: 'yt', t: rel(2060), ch: ['email'], link: 'index.html', status: 'ack' },
    { id: 'e8', cat: 'digest_w', sev: 'info', title: 'Weekly executive pulse is ready', body: 'Views +9.4%, engagement rate 3.8%, 2 alerts needed action. One-page PDF attached.', platform: 'ig', t: rel(3300), ch: ['email'], link: 'reports.html', status: 'seen' },
    { id: 'e9', cat: 'rival_creator', sev: 'warning', title: 'Rival signs creator on your shortlist', body: 'Meera Iyer posted paid content for Nuvo Skin (Reel, 1.1M views).', platform: 'ig', t: rel(4100), ch: ['email', 'whatsapp'], link: 'creators.html', status: 'seen' },
    { id: 'e10', cat: 'theme_rise', sev: 'info', title: '“Tinted SPF” theme up 58% week-on-week', body: 'Within Sunscreen season; positive sentiment 82%.', platform: 'yt', t: rel(5200), ch: ['email'], link: 'topics.html#t=top_spf', status: 'seen' },
    { id: 'e11', cat: 'rival_viral', sev: 'info', title: 'Nuvo Skin long-form review passes 2.4M views', body: 'A 14-minute ingredient breakdown is outperforming their Shorts 3 to 1. Study the hook and chapters.', platform: 'yt', t: rel(300), ch: ['email'], link: 'competitors.html#d=cmpt_yt', status: 'new' },
    { id: 'e12', cat: 'topic_spike', sev: 'info', title: '“Hair fall” conversation on YouTube +46% in 24h', body: 'Driven by rosemary-oil explainers; positive sentiment 61%.', platform: 'yt', t: rel(900), ch: ['email', 'whatsapp'], link: 'topics.html#t=top_hair', status: 'seen' },
    { id: 'e13', cat: 'eng_drop', sev: 'warning', title: 'Haircare Reset engagement −34% day-on-day', body: 'Comment volume fell after the review video peaked. Pin a comment and reply to the top 20.', platform: 'yt', t: rel(1800), ch: ['email'], link: 'campaigns.html#c=cmp_hair', status: 'new' }
  ];

  /* behind-the-scenes both-platform comparison for summaries and reports (not a listed dashboard) */
  var brandComp = buildCompetitor('Lumera vs rivals', { id: 'cmpt_brand', platforms: ['ig', 'yt'] });
  G.data = { brandComp: brandComp, N: N, days: days, brand: brand, creators: creators, campCreators: campCreators, rivalCreators: rivalCreators, topicCreators: topicCreators, trendCreators: trendCreators, cById: cById, campaigns: campaigns, competitors: competitors, topics: topics, rivals: rivals, catalog: catalog, catById: catById, inbox: inbox, cities: cities, genres: genres, interests: interests,
    makeBrand: makeBrand, buildCampaign: buildCampaign, buildCompetitor: buildCompetitor, buildTopic: buildTopic, hash: hash, today: today, mulberry: mulberry, shuffle: shuffle, fmts: fmts };
})(window.G5 = window.G5 || {});
