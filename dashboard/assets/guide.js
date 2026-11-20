/* Tab guide: a short, plain-language "what is this tab" panel on every tab of every report,
   plus clickable chips for each metric on the page. Nobody should have to guess what a tab or a number means. */
(function (G) {
  var esc = G.esc;
  var H = G.tabHelp = {
    brand: {
      overview: { name: 'Overview', shows: 'The big picture of your own channel: what changed, how people feel, and what to do next.', read: 'Start with the headline. The three cards are the signals that matter most, and the chart shows your views day by day against the period before.', why: 'It tells you in 30 seconds whether something needs your attention.' },
      content: { name: 'Content', shows: 'How your posts perform: which formats, days and individual posts work best.', read: 'Longer bars mean more views. Compare formats to see what earns the most attention and the strongest reaction.', why: 'It shows you what to post more of.' },
      audience: { name: 'Audience', shows: 'Who follows you: gender, age, cities, and how fast your audience is growing.', read: 'Each split adds up to 100%. The growth line shows followers gained over time.', why: 'It tells you whether you are reaching the people you want.' },
      sentiment: { name: 'Sentiment', shows: 'What people say in your comments: how many are positive or negative, what they love, and what they complain about.', read: 'Green is positive and red is negative. Themes are the topics people bring up most.', why: 'You can spot a problem early and reply to the right concerns.' },
      creators: { name: 'Top creators', shows: 'Creators who already post about your brand, and how much attention they bring.', read: 'Ranked by views. The ones with strong engagement are your best partners to approach.', why: 'People who already talk about you are the easiest partners to work with.' },
      settings: { name: 'Settings', shows: 'How this dashboard is set up: your brand, goals and tracked hashtags.', read: 'Your goals decide what the dashboard puts first. They never change your numbers.', why: 'Keeps the dashboard focused on what you care about.' }
    },
    campaigns: {
      overview: { name: 'Overview', shows: 'Whether this campaign is on track against its goal, and what to do about it.', read: 'The chart compares what you have delivered with the plan. Below the plan line means you are behind.', why: 'It tells you early enough to fix a campaign that is slipping.' },
      creators: { name: 'Creators', shows: 'How each creator in this campaign performs, and what they cost.', read: 'Return is the value of the views divided by the money spent. Above 1× means the creator paid for themselves.', why: 'It shows who to rebook and who to drop.' },
      content: { name: 'Content', shows: 'Which posts and formats delivered the most views and reactions in this campaign.', read: 'Top posts are ranked by views. The format split shows what mix of content you used.', why: 'You learn what to ask creators to make next time.' },
      audience: { name: 'Audience & sentiment', shows: 'Who the campaign reached and how people reacted in the comments.', read: 'Percentages show the split of the audience. Sentiment is the balance of positive and negative reactions.', why: 'It confirms you reached the right people and that they liked it.' },
      links: { name: 'Links & conversions', shows: 'Clicks and orders that came from the links creators shared.', read: 'Clicks are visits to the link. Orders are purchases that started from it.', why: 'It connects creator posts to real sales.' },
      table: { name: 'Data table', shows: 'Every post in the campaign in one sortable table.', read: 'Click a column title to sort. Use it when you want to check a specific post.', why: 'The raw detail behind every chart.' },
      settings: { name: 'Settings', shows: 'The campaign setup: name, hashtags, handles, goal, budget and dates.', read: 'Changing hashtags, handles or dates changes which posts are tracked.', why: 'Keeps the campaign tracking the right content.' },
      log: { name: 'Activity log', shows: 'A history of what happened in this campaign and who changed what.', read: 'Newest first.', why: 'So the whole team can see what changed and when.' }
    },
    competitors: {
      overview: { name: 'Overview', shows: 'How you compare with your rivals right now, and what to do about it.', read: 'The bars show each brand’s share of the attention. Yours is highlighted.', why: 'It shows who is winning and by how much.' },
      creators: { name: 'Rival creators', shows: 'Which creators your rivals work with, and how much of their content is paid.', read: '“Overlap” marks creators who also work with you.', why: 'It shows where rivals find their reach, and which creators you may be sharing.' },
      content: { name: 'Content', shows: 'What your rivals post: formats, how often, and which posts did best.', read: 'Compare brands side by side. Posting more often does not always mean more attention.', why: 'You learn what is working for others in your category.' },
      campaigns: { name: 'Campaign teardown', shows: 'The campaigns your rivals ran, and how they performed.', read: 'Each row is a campaign. Look for the ones that earned the most attention.', why: 'It helps you plan counter-moves.' },
      sentiment: { name: 'Sentiment', shows: 'How people feel about each brand in your set.', read: 'Higher means more people are positive. Compare yours with the rest.', why: 'It shows whether you are liked more or less than your rivals.' },
      gaps: { name: 'Gaps & opportunities', shows: 'Where rivals are ahead of you, and where you can win.', read: 'Each card is one gap with a suggested move.', why: 'It turns the comparison into a to-do list.' },
      settings: { name: 'Settings', shows: 'Which brands, handles and hashtags this comparison tracks.', read: 'Change the rivals or groups here.', why: 'Keeps the comparison fair and up to date.' }
    },
    topics: {
      overview: { name: 'Overview', shows: 'What people are saying about this topic, and whether it is growing.', read: 'The headline tells you if the conversation is rising, steady or cooling.', why: 'You can jump into a topic while it is hot.' },
      handles: { name: 'Top handles', shows: 'The accounts that drive the conversation on this topic.', read: 'Ranked by engagement. Big accounts are not always the most effective.', why: 'These are the voices to follow or work with.' },
      themes: { name: 'Themes', shows: 'The sub-topics people talk about, and which are growing fastest.', read: 'Share is how much of the conversation a theme takes. Growth is how fast it is rising.', why: 'It shows what angle to take in your content.' },
      audience: { name: 'Sentiment & audience', shows: 'How people feel about the topic and where they are.', read: 'Positive, neutral and negative add up to 100%. Cities show where the talk is strongest.', why: 'It shows whether the topic is a safe place to join.' },
      landscape: { name: 'Creator landscape', shows: 'The creators active in this topic and how they compare.', read: 'Each row is a creator with their audience and reach on this topic.', why: 'It helps you find partners who already own the topic.' },
      settings: { name: 'Settings', shows: 'The keywords and hashtags that define this topic.', read: 'Add or remove keywords to widen or narrow what is tracked.', why: 'Better keywords give better results.' }
    },
    trends: {
      overview: { name: 'Overview', shows: 'Which trends in your category are worth joining right now.', read: 'The headline counts live trends. The cards below tell you which to act on first.', why: 'Joining a trend early earns the most attention.' },
      trends: { name: 'Trends', shows: 'Every trend in your category with its stage and how fast it is growing.', read: 'Stage tells you where a trend is in its life. A higher score means it is worth more of your time.', why: 'It tells you what to join, ride or skip.' },
      momentum: { name: 'Momentum', shows: 'Which trends are speeding up and which are cooling.', read: 'The rising list is where to join. The cooling list is where to stop spending effort.', why: 'Avoids wasting content on a trend that is ending.' },
      creators: { name: 'Top creators', shows: 'The creators driving these trends.', read: 'Sorted by how much attention they earn in the trends.', why: 'Good partners if you want to join a trend with credibility.' },
      demo: { name: 'Demographics', shows: 'Who is behind and following these trends: gender, region and age.', read: 'Each split adds up to 100%.', why: 'Tells you whether the trend fits your audience.' },
      playbook: { name: 'Content playbook', shows: 'The formats, hooks and ideas that are working in these trends.', read: 'Percentages show how often each one shows up in trend posts.', why: 'A ready-made recipe for your next post.' },
      brands: { name: 'Brands', shows: 'Which brands are mentioned in these trends, and where you stand.', read: 'Rank 1 is the most mentioned brand.', why: 'Shows whether you are visible where the attention is.' },
      gallery: { name: 'Gallery', shows: 'Example posts from these trends.', read: 'Open a post to see why it worked.', why: 'Quick inspiration for your creators.' },
      ai: { name: 'AI insights', shows: 'A written summary of the opportunities and watch-outs in this category.', read: 'Each point is based on the trend data.', why: 'The shortest way to brief your team.' }
    }
  };

  /* every metric mentioned on this tab, found from the page's own labels */
  function metricsOn(root) {
    var seen = {}, out = [];
    var sel = 'h3, .lbl, .kpi .l > span:first-child, th, .card-h .sub, .sect-h h2, .rowbar .n, .stat-row span, .fgroup > summary, [data-metric]';
    Array.prototype.forEach.call(root.querySelectorAll(sel), function (el) {
      if (el.closest('.guide')) return;
      var own = el.cloneNode(true); Array.prototype.forEach.call(own.querySelectorAll('.pill,.info'), function (n) { n.remove(); });
      var k = el.dataset.metric || G.metricKey(own.textContent);
      if (k && G.metrics[k] && !seen[k]) { seen[k] = 1; out.push(k); }
    });
    return out.slice(0, 10);
  }

  /* modal: what a metric means, in plain words */
  G.explainMetric = function (key) {
    var m = G.metrics[key]; if (!m) return;
    var p = G.state.platform, note = m[p];
    G.modal({ title: m.name, size: 'sm', body: '<p style="font-size:16px;line-height:1.55;margin-bottom:16px">' + esc(m.def) + '</p>' +
      '<div class="vz-def"><div><span>How we work it out</span>' + esc(m.calc) + '</div>' + (m.ex ? '<div><span>Example</span>' + esc(m.ex) + '</div>' : '') + (note ? '<div><span>On ' + G.platName(p) + '</span>' + esc(note) + '</div>' : '') + (m.note ? '<div><span>Good to know</span>' + esc(m.note) + '</div>' : '') + '<div><span>Where it comes from</span>' + esc(m.srcLabel) + '</div></div>',
      buttons: [{ label: 'Ask Miro about this', fn: function () { G.merlin.askAll('What is ' + m.name.toLowerCase() + '?'); } }, { label: 'Close', cls: 'primary' }] });
  };

  /* the panel under the headline */
  G.guide = function (root, page, tab) {
    var h = H[page] && H[page][tab]; if (!root || !h) return;
    var old = root.querySelector(':scope > .guide'); if (old) old.remove();
    var keys = metricsOn(root);
    var html = '<section class="guide"><div class="g-ic">' + G.ico('flag') + '</div><div class="g-b"><div class="g-t">What this tab shows</div><p>' + esc(h.shows) + '</p>' +
      '<div class="g-more" hidden><div class="g-row"><span>How to read it</span>' + esc(h.read) + '</div><div class="g-row"><span>Why it matters</span>' + esc(h.why) + '</div>' +
      (keys.length ? '<div class="g-row"><span>Numbers on this tab (tap one)</span><div class="g-chips">' + keys.map(function (k) { return '<button type="button" data-explain="' + k + '">' + esc(G.metrics[k].name) + '</button>'; }).join('') + '</div></div>' : '') + '</div>' +
      '<div class="g-act"><button type="button" class="btn sm" data-gmore aria-expanded="false">How to read it</button><button type="button" class="btn sm ghost" data-merlin="What does the ' + esc(h.name) + ' tab show?">' + G.ico('spark') + 'Ask Miro</button></div></div></section>';
    var first = root.querySelector(':scope > .hero, :scope > .lede');
    if (first) { var anchor = first; var nx = first.nextElementSibling; first.insertAdjacentHTML('afterend', html); } else root.insertAdjacentHTML('afterbegin', html);
    var g = root.querySelector(':scope > .guide');
    var btn = g.querySelector('[data-gmore]'), more = g.querySelector('.g-more');
    btn.onclick = function () { var o = more.hidden; more.hidden = !o; btn.setAttribute('aria-expanded', String(o)); btn.textContent = o ? 'Hide' : 'How to read it'; };
    Array.prototype.forEach.call(g.querySelectorAll('[data-explain]'), function (b) { b.onclick = function () { G.explainMetric(b.dataset.explain); }; });
    G.wire(g);
  };

  /* Miro can answer "what does the Sentiment tab show?" from the same text */
  G.guideLookup = function (q) {
    var t = q.toLowerCase(), pageWords = { brand: /brand|my channel|own channel/, campaigns: /campaign/, competitors: /competitor|rival/, topics: /topic/, trends: /trend/ }, hits = [];
    Object.keys(H).forEach(function (pg) { Object.keys(H[pg]).forEach(function (tb) { var nm = H[pg][tb].name.toLowerCase(); if (t.indexOf(nm) > -1) hits.push({ pg: pg, tb: tb, h: H[pg][tb], pgMatch: pageWords[pg].test(t) }); }); });
    if (!hits.length) return null;
    hits.sort(function (a, z) { return (z.pgMatch ? 1 : 0) - (a.pgMatch ? 1 : 0); });
    return hits[0];
  };
})(window.G5 = window.G5 || {});
