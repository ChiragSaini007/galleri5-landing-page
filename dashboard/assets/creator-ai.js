/* Creator AI: turns a plain-English request ("skincare creators in Pune under ₹10K with a real audience")
   into the same filters the Creator Discovery sidebar uses. Shared by Creator Discovery and Miro Chat.
   It only filters and ranks creators that exist in the database; it never invents creators. */
(function (G) {
  var D = G.data, F = G.fmt;
  var A = G.creatorAI = {};

  var GENRES = [['Skincare', /skin ?care|skin\b|sunscreen|\bspf\b|serum|moistur|cleanser|acne|glow/], ['Makeup', /make ?up|lipstick|foundation|cosmetic/], ['Haircare', /hair/], ['Fragrance', /fragrance|perfume|scent/], ['Wellness', /wellness|health|yoga|nutrition|diet/], ['Lifestyle', /lifestyle|vlog/], ['Fashion', /fashion|outfit|\bstyle\b/], ['Grooming', /groom|beard/]];
  var INTERESTS = [['K-beauty', /k-?beauty|korean/], ['Ingredient science', /ingredient|dermat|science/], ['Budget beauty', /budget beauty|dupes?/], ['Luxury', /luxury|premium/], ['Clean beauty', /clean beauty|natural|non-?toxic/], ['Ayurveda', /ayurved/], ['Fitness', /fitness|gym|workout/], ['Travel', /travel/], ['Parenting', /parent|\bmoms?\b|\bdads?\b/], ['Food', /\bfood\b|recipe/]];
  var TIERS = [['Nano', 0, 1e4], ['Micro', 1e4, 1e5], ['Mid', 1e5, 1e6], ['Macro', 1e6, 1e12]];
  var num = function (s, unit) { var v = parseFloat(String(s).replace(/,/g, '')); if (isNaN(v)) return null; unit = (unit || '').toLowerCase(); return unit === 'k' ? v * 1e3 : unit === 'm' ? v * 1e6 : (unit === 'l' || unit === 'lakh' || unit === 'lac') ? v * 1e5 : v; };

  /* returns { f: filter patch, chips: [{key, val, label}], sort, limit, platform } */
  A.parse = function (text) {
    var t = ' ' + String(text || '').toLowerCase().replace(/[’]/g, "'") + ' ', f = {}, chips = [], out = { f: f, chips: chips, sort: null, limit: null, platform: null };
    var add = function (key, val, label) { if (Array.isArray(f[key]) || (f[key] == null && typeof val === 'string' && key !== 'q')) { (f[key] = f[key] || []).indexOf(val) < 0 && f[key].push(val); } else f[key] = val; chips.push({ key: key, val: val, label: label }); };
    if (/youtube|\byt\b|shorts/.test(t)) out.platform = 'yt'; else if (/instagram|\big\b|reels?/.test(t)) out.platform = 'ig';
    INTERESTS.forEach(function (x) { if (x[1].test(t)) add('interests', x[0], x[0]); });
    GENRES.forEach(function (x) { if (x[1].test(t.replace(/k-?beauty/g, ''))) add('genres', x[0], x[0]); });
    if (/\bbeauty\b/.test(t.replace(/k-?beauty|clean beauty|budget beauty/g, '')) && !(f.genres || []).length) { add('genres', 'Skincare', 'Skincare'); add('genres', 'Makeup', 'Makeup'); }
    D.cities.forEach(function (c) {
      var re = new RegExp('\\b' + c.toLowerCase() + '\\b');
      if (re.test(t)) { if (new RegExp('(audience|followers|viewers)[^.]{0,25}' + c.toLowerCase()).test(t)) add('aCities', c, 'Audience in ' + c); else add('cities', c, c); }
    });
    /* budget */
    var m = t.match(/(?:under|below|less than|within|up ?to|upto|max(?:imum)?|at most|budget(?: of)?|<)\s*(?:rs\.?|inr|₹)?\s*([\d,.]+)\s*(k|l|lakh|lac)?\b(?!\s*(?:followers|subs|subscribers))/);
    var m2 = t.match(/(?:₹|rs\.?|inr)\s*([\d,.]+)\s*(k|l|lakh|lac)?\s*(?:per post|a post|budget|or less|max)?/);
    var cost = m ? num(m[1], m[2]) : m2 ? num(m2[1], m2[2]) : null;
    if (cost != null && cost >= 500) add('maxCost', Math.round(cost), 'Up to ' + F.inr(Math.round(cost)) + ' a post');
    else if (/cheap|affordable|low[- ]cost|budget[- ]friendly|inexpensive/.test(t)) { add('maxCost', 10000, 'Up to ' + F.inr(10000) + ' a post'); }
    /* followers → tiers */
    var tierWords = [['Nano', /\bnano\b/], ['Micro', /\bmicro\b/], ['Mid', /\bmid[- ]?(tier|size)?\b/], ['Macro', /\bmacro\b|celebrity|\bmega\b/]];
    tierWords.forEach(function (x) { if (x[1].test(t)) add('tiers', x[0], x[0] + ' creators'); });
    var fm = t.match(/(under|below|less than|up ?to|upto|over|above|more than|at least)\s*([\d,.]+)\s*(k|m|l|lakh)?\s*(followers|subs|subscribers)/);
    if (fm && !(f.tiers || []).length) { var v = num(fm[2], fm[3]), under = /under|below|less|up/.test(fm[1]); TIERS.forEach(function (T) { if (under ? T[1] < v : T[2] > v) add('tiers', T[0], T[0] + ' tier'); }); }
    /* scores */
    var fit = t.match(/\bfit\b[^0-9]{0,18}(\d{2})/); if (fit) add('fit', +fit[1], 'Brand fit ' + fit[1] + '+'); else if (/high fit|best fit|good fit|great fit|right fit|on[- ]brand|fits? (our|my) brand/.test(t)) add('fit', 80, 'Brand fit 80+');
    var au = t.match(/authentic\w*[^0-9]{0,18}(\d{2})/); if (au) add('auth', +au[1], 'Authenticity ' + au[1] + '+'); else if (/authentic|real audience|genuine|no fake|without fake|bot[- ]?free|trustworthy|real followers|fake followers/.test(t)) add('auth', 80, 'Authenticity 80+');
    var er = t.match(/engagement(?: rate)?[^0-9]{0,18}([\d.]+)\s*%?/); if (er && +er[1] > 0 && +er[1] < 30) add('er', +er[1], 'Engagement ' + er[1] + '%+'); else if (/high engagement|highly engaged|engaged audience|strong engagement/.test(t)) add('er', 4, 'Engagement 4%+');
    /* who */
    if (/(audience|followers|viewers)[^.]{0,22}(women|female|ladies)|(women|female)[- ](heavy|skewed|audience)/.test(t)) add('aFemale', 65, 'Mostly women audience');
    else if (/\b(female|women|woman|girls?|ladies)\b/.test(t)) add('gender', 'Female', 'Women creators');
    else if (/\b(male|men|man|guys?)\b/.test(t) && !/women/.test(t)) add('gender', 'Male', 'Men creators');
    if (/gen ?z|18-?24|college|students?/.test(t)) add('ages', '18-24', 'Audience 18–24'); if (/millennial|25-?34/.test(t)) add('ages', '25-34', 'Audience 25–34'); if (/35-?44/.test(t)) add('ages', '35-44', 'Audience 35–44');
    if (/(already|who)?\s*(mention|talk(ed)? about|post(ed)? about|recommend)\w*\s+(us|lumera|our brand|my brand)/.test(t) || /already (know|love) (us|lumera)/.test(t)) add('mentions', 'Mentions Lumera', 'Already mention Lumera');
    if (/(mention|work(ed)? with)\w*\s+(rivals?|competitors?|other brands)/.test(t)) add('mentions', 'Mentions other brands', 'Work with other brands');
    if (/no brand|new to brands|haven'?t worked with|unsponsored|never (worked|promoted)/.test(t)) add('mentions', 'No brand mentions', 'No brand mentions yet');
    /* order and size */
    if (/best return|\broi\b|value for money|worth the money|biggest return|highest return/.test(t)) { out.sort = 'roi'; chips.push({ key: 'sort', val: 'roi', label: 'Best return first' }); }
    else if (/cheapest|lowest cost|cost per view|least expensive/.test(t)) { out.sort = 'cost'; chips.push({ key: 'sort', val: 'cost', label: 'Cheapest first' }); }
    else if (/most followers|biggest audience|largest|highest reach/.test(t)) { out.sort = 'followers'; chips.push({ key: 'sort', val: 'followers', label: 'Most followers first' }); }
    else if (/highest engagement|most engaged|best engagement/.test(t)) { out.sort = 'er'; chips.push({ key: 'sort', val: 'er', label: 'Most engaged first' }); }
    var tp = t.match(/\btop\s*(\d{1,3})\b|\b(\d{1,3})\s+(creators|influencers)\b|\bshortlist(?: of)?\s*(\d{1,3})\b/); if (tp) { out.limit = Math.min(60, +(tp[1] || tp[2] || tp[4])); chips.push({ key: 'limit', val: out.limit, label: 'Top ' + out.limit }); }
    return out;
  };

  /* the same rules as the sidebar filters */
  A.eligible = function (c, P) { return P === 'ig' ? !!c.ig : !!c.yt_; };
  A.followers = function (c, P) { return P === 'ig' ? (c.ig ? c.ig.followers : 0) : (c.yt_ ? c.yt_.subs : 0); };
  A.er = function (c, P) { return P === 'ig' ? (c.ig ? c.ig.er : 0) : (c.yt_ ? c.yt_.er : 0); };
  A.views = function (c, P) { return P === 'ig' ? (c.ig ? c.ig.avgViews : 0) : (c.yt_ ? c.yt_.avgViews : 0); };
  A.match = function (c, f, P) {
    if (!A.eligible(c, P)) return false;
    var has = function (k) { return f[k] && f[k].length; };
    if (has('tiers')) { var fl = A.followers(c, P); if (!f.tiers.some(function (t) { var T = TIERS.filter(function (x) { return x[0] === t; })[0]; return fl >= T[1] && fl < T[2]; })) return false; }
    if (has('gender') && f.gender.indexOf(c.gender) < 0) return false;
    if (has('cities') && f.cities.indexOf(c.city) < 0) return false;
    if (has('genres') && !f.genres.some(function (g) { return c.genres.indexOf(g) > -1; })) return false;
    if (has('interests') && !f.interests.some(function (g) { return c.interests.indexOf(g) > -1; })) return false;
    if (has('mentions') && !f.mentions.every(function (m) { return m === 'Mentions Lumera' ? c.mentions.lumera > 0 : m === 'Mentions other brands' ? c.mentions.rivals > 0 : (c.mentions.lumera === 0 && c.mentions.rivals === 0); })) return false;
    if (f.aFemale && c.audience.female < f.aFemale) return false;
    if (has('ages')) { var m = 0, k = ''; Object.keys(c.audience.age).forEach(function (a) { if (c.audience.age[a] > m) { m = c.audience.age[a]; k = a; } }); if (f.ages.indexOf(k) < 0) return false; }
    if (has('aCities') && !c.audience.cities.some(function (x) { return f.aCities.indexOf(x.city) > -1; })) return false;
    if (f.fit && c.fit < f.fit) return false;
    if (f.maxCost && c.cost > f.maxCost) return false;
    if (f.auth && c.authenticity < f.auth) return false;
    if (f.er && A.er(c, P) < f.er) return false;
    return true;
  };
  A.sortFn = function (sort, P) { return function (a, b) { return sort === 'cost' ? a.cost - b.cost : sort === 'er' ? A.er(b, P) - A.er(a, P) : sort === 'followers' ? A.followers(b, P) - A.followers(a, P) : sort === 'roi' ? b.roi - a.roi : b.fit - a.fit; }; };
  /* no exact match: drop the strictest filters one at a time until a few creators remain */
  var DROP = ['er', 'auth', 'fit', 'maxCost', 'aFemale', 'mentions', 'ages', 'aCities', 'interests', 'tiers', 'gender', 'cities', 'genres'], NAME = { er: 'engagement', auth: 'authenticity', fit: 'brand fit', maxCost: 'budget', aFemale: 'audience gender', mentions: 'brand mentions', ages: 'audience age', aCities: 'audience city', interests: 'interests', tiers: 'size', gender: 'gender', genres: 'genre', cities: 'city' };
  A.runRelaxed = function (parsed, P, min) {
    var f = JSON.parse(JSON.stringify(parsed.f)), dropped = [], list = D.creators.filter(function (c) { return A.match(c, f, P); });
    for (var i = 0; i < DROP.length && list.length < (min || 3); i++) {
      var k = DROP[i]; if (f[k] == null || (Array.isArray(f[k]) && !f[k].length) || f[k] === 0) continue;
      f[k] = Array.isArray(f[k]) ? [] : 0; dropped.push(NAME[k]); list = D.creators.filter(function (c) { return A.match(c, f, P); });
    }
    list.sort(A.sortFn(parsed.sort || 'fit', P)); return { list: list, dropped: dropped, f: f };
  };
  A.run = function (parsed, P) {
    var pool = D.creators.filter(function (c) { return A.match(c, parsed.f, P); });
    pool.sort(A.sortFn(parsed.sort || 'fit', P)); return pool;
  };

  /* CSV for a shortlist */
  A.csvCols = function (P) {
    var handle = function (c) { return P === 'yt' ? c.yt : '@' + c.handle; };
    return [
      { label: 'Name', val: function (c) { return c.name; } }, { label: 'Handle', val: handle }, { label: 'Platform', val: function () { return P === 'yt' ? 'YouTube' : 'Instagram'; } },
      { label: 'City', val: function (c) { return c.city; } }, { label: 'Genres', val: function (c) { return c.genres.join('; '); } },
      { label: P === 'yt' ? 'Subscribers' : 'Followers', val: function (c) { return A.followers(c, P); } }, { label: 'Engagement rate %', val: function (c) { return A.er(c, P); } }, { label: 'Average views', val: function (c) { return A.views(c, P); } },
      { label: 'Brand fit (0-100)', val: function (c) { return c.fit; } }, { label: 'Audience authenticity (0-100)', val: function (c) { return c.authenticity; } },
      { label: 'Estimated cost per post (INR)', val: function (c) { return c.cost; } }, { label: 'Estimated return (x)', val: function (c) { return c.roi; } }, { label: 'Paid content share %', val: function (c) { return c.paidShare; } },
      { label: 'Audience female %', val: function (c) { return c.audience.female; } }
    ];
  };
  A.exportCsv = function (ids, name, P) {
    var rows = ids.map(function (i) { return D.cById[i]; }).filter(Boolean);
    if (!rows.length) { G.toast('Nothing to export yet'); return; }
    G.csv('galleri5-' + String(name || 'shortlist').toLowerCase().replace(/[^a-z0-9]+/g, '-'), A.csvCols(P || G.state.platform), rows);
    G.toast('Exported ' + rows.length + ' creator' + (rows.length > 1 ? 's' : '') + ' (CSV)');
  };
})(window.G5 = window.G5 || {});
