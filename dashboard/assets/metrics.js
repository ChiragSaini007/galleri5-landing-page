/* Metric glossary + (i) info popovers. Labels anywhere on the page that match a metric are decorated automatically. */
(function (G) {
  var M = G.metrics = {
    views: { name: 'Views', labels: ['views', 'avg views', 'expected views', 'views delivered', 'total views'], def: 'The number of times your content was viewed. Views is the single, unified metric across every format, replacing impressions and plays.', calc: 'Sum of views on all tracked posts in the selected date range.', ig: 'Instagram: Reel plays plus feed, Carousel and Story views, counted once per view.', yt: 'YouTube: qualified views on long-form videos and Shorts. A Shorts view is counted when playback starts.' },
    engagements: { name: 'Engagements', labels: ['engagements'], def: 'Actions people take on your content.', calc: 'Likes + comments + shares across tracked posts in the date range.', ig: 'Instagram: likes, comments and shares. Saves are not publicly available and are excluded.', yt: 'YouTube: likes, comments and shares reported by the platform.' },
    er: { name: 'Engagement rate', labels: ['engagement rate', 'eng. rate', 'er', 'eng. rate %', 'er %', 'min engagement rate'], def: 'How strongly viewers respond to content, independent of audience size.', calc: 'Engagements ÷ Views × 100 for the selected date range. The change shown is the relative change vs the previous period of equal length.', ig: 'Instagram: calculated on views, not followers, so Reels and static posts are comparable.', yt: 'YouTube: calculated on views, so Shorts and long-form are comparable.' },
    reach: { name: 'Reach', labels: ['reach'], def: 'Estimated number of unique accounts that saw your content at least once. Always lower than or equal to Views.', calc: 'Unique accounts reached across tracked posts in the date range.', ig: 'Instagram: unique accounts that viewed a post, Reel or Story.', yt: 'YouTube: unique viewers who watched a video or Short.' },
    sov: { name: 'Share of voice', labels: ['share of voice', 'sov', 'your sov', 'your share of voice'], def: 'Your slice of attention in the competitor set you are tracking.', calc: 'Your views ÷ (your views + tracked competitors’ views) × 100 on the selected platform and date range.', ig: 'Instagram: based on views of posts matching each brand’s tracked handles and hashtags.', yt: 'YouTube: based on views of videos and Shorts matching each brand’s tracked channels and keywords.' },
    sent: { name: 'Net sentiment', labels: ['net sentiment', 'sentiment'], def: 'The balance of positive vs negative reaction to your brand.', calc: 'Positive mentions % − Negative mentions %. Neutral mentions are excluded. Mentions are comments and captions on tracked content.', ig: 'Instagram: comments on tracked posts and captions that mention the brand.', yt: 'YouTube: comments on tracked videos and Shorts, plus titles and descriptions that mention the brand.' },
    posi: { name: 'Positive sentiment', labels: ['positive sentiment', 'positive', 'positive %', 'positive mentions'], def: 'Share of mentions classified as positive.', calc: 'Positive mentions ÷ all classified mentions × 100.' },
    nega: { name: 'Negative sentiment', labels: ['negative', 'negative %', 'negative mentions'], def: 'Share of mentions classified as negative.', calc: 'Negative mentions ÷ all classified mentions × 100.' },
    health: { name: 'Brand health score', labels: ['brand health /10', 'brand health score', 'health score', 'health'], def: 'A 0–10 summary of how the brand is doing on the selected platform.', calc: 'Starts from a 6.2 baseline, then adds net sentiment above 60, views growth vs the previous period and the change in engagement rate. Clamped between 3 and 9.6.' },
    followers: { name: 'Followers gained', labels: ['followers gained', 'followers', 'follower count'], def: 'Net new followers over the date range.', calc: 'Followers at end of range − followers at start of range.', ig: 'Instagram: net change in followers of the tracked brand account.' },
    subs: { name: 'Subscribers gained', labels: ['subscribers gained', 'subscribers', 'subs'], def: 'Net new subscribers over the date range.', calc: 'Subscribers at end of range − subscribers at start of range.', yt: 'YouTube: net change in subscribers of the tracked brand channel.' },
    watch: { name: 'Watch time', labels: ['watch time', 'watch time (hrs)', 'watch hours'], def: 'Total time viewers spent watching your content.', calc: 'Sum of minutes watched across videos and Shorts ÷ 60, in hours.', yt: 'YouTube only.' },
    avd: { name: 'Average view duration', labels: ['avg. view duration', 'avg view duration', 'average view duration'], def: 'How long the average view lasts.', calc: 'Watch time ÷ Views, in seconds.', yt: 'YouTube only.' },
    posts: { name: 'Posts', labels: ['posts', 'posts/wk', 'posts / week', 'your posts / week', 'creators / posts', 'posts & videos'], def: 'Number of posts or videos published by the tracked handles in the date range. Per-week figures divide by the number of weeks in the range.', calc: 'Count of tracked posts in the date range.' },
    campaigns: { name: 'Active campaigns', labels: ['active campaigns'], def: 'Campaigns with status Active that track the selected platform.', calc: 'Count of active campaigns that include this platform.' },
    goal: { name: 'Delivery vs goal', labels: ['delivery vs goal', 'goal progress', 'pacing', 'of goal', 'delivered'], def: 'How much of the campaign’s views goal has been delivered.', calc: 'Views delivered ÷ views goal × 100. “Behind plan” means below 85%.' },
    proj: { name: 'Projected views', labels: ['projected'], def: 'Where the campaign will land at the current run-rate.', calc: 'Average daily views so far × total campaign days.' },
    spend: { name: 'Spend', labels: ['spend'], def: 'Estimated creator fees for content delivered so far.', calc: 'Sum of agreed or estimated fees per delivered post. Excludes platform ad spend.' },
    cpv: { name: 'Cost per view', labels: ['cost per view', 'cpv', 'avg. cost per view'], def: 'What each view cost you.', calc: 'Creator spend ÷ views delivered, in ₹.' },
    fit: { name: 'Brand-fit score', labels: ['brand-fit', 'brand-fit score', 'fit', 'min brand-fit score', 'brand-fit score'], def: 'How well a creator matches your brand, scored 0–100.', calc: 'Weighted blend of niche match, audience overlap with your target audience, authenticity and brand-safety signals.' },
    cost: { name: 'Estimated cost per post', labels: ['cost', 'cost per post', 'est. cost', 'estimated cost', 'max cost per post'], def: 'Estimated fee for one post.', calc: 'Modelled from audience size, engagement and typical rate cards. An estimate, not a quote.' },
    brandm: { name: 'Brand mentions', labels: ['brand mentions'], def: 'Whether a creator has mentioned your brand or your rivals in their content.', calc: 'Count of posts and videos in the last 12 months that tag or name the brand.' },
    emv: { name: 'Earned value', labels: ['earned value', 'earned media value'], def: 'The estimated media value of the views you received.', calc: 'Views × ₹0.22 benchmark value per view.' },
    roi: { name: 'Return', labels: ['return', 'return (×)', 'return (x)', 'return on spend'], def: 'Earned value per rupee spent.', calc: 'Earned media value ÷ cost. Earned media value = views × ₹0.22 benchmark value per view (adjusted by brand-fit for creators not yet booked).' },
    auth: { name: 'Authenticity', labels: ['authenticity', 'min authenticity'], def: 'Audience quality score, 0–100.', calc: 'Estimated share of real, active followers from engagement patterns, follower-growth shape and comment quality. Higher is better.' },
    paid: { name: 'Paid share', labels: ['paid share', 'paid content share', 'paid'], def: 'Share of content that is sponsored.', calc: 'Posts with a paid-partnership label or detected sponsorship ÷ all posts × 100.' },
    organic: { name: 'Organic share', labels: ['organic'], def: 'Share of content that is not sponsored.', calc: '100% − paid share.' },
    clicks: { name: 'Link clicks', labels: ['link clicks', 'clicks'], def: 'Clicks on UTM-tagged links that creators share.', calc: 'Count of tracked-link clicks attributed to the campaign.' },
    atc: { name: 'Add to cart', labels: ['add to cart'], def: 'Sessions from tracked links that added a product to cart.', calc: 'Count of add-to-cart events attributed to tracked links.' },
    orders: { name: 'Orders', labels: ['orders'], def: 'Purchases attributed to tracked links.', calc: 'Count of completed orders attributed to tracked links (last click).' },
    cpo: { name: 'Cost per order', labels: ['cost per order'], def: 'What each attributed order cost.', calc: 'Creator spend ÷ orders.' },
    mentions: { name: 'Mentions', labels: ['mentions', 'volume', 'conversation volume'], def: 'Posts and videos that match the topic’s keywords or hashtags.', calc: 'Count of matching posts and videos on the selected platform in the date range.' },
    share: { name: 'Theme share', labels: ['share of conversation', 'theme share'], def: 'How much of the topic conversation a theme takes up.', calc: 'Mentions assigned to the theme ÷ all mentions of the topic × 100.' },
    growth: { name: 'Growth', labels: ['growth', 'week-on-week growth'], def: 'Change vs the previous period of equal length.', calc: '(Current − previous) ÷ previous × 100.' },
    heat: { name: 'Best time to post', labels: ['best time to post'], def: 'When your content earns the most engagement.', calc: 'Engagement index by day of week and 2-hour block (IST) from your recent posts. Darker = higher.' },
    aiq: { name: 'AI-search description', labels: ['how ai assistants describe lumera', 'how ai assistants describe the brand'], def: 'How general-purpose AI assistants summarise your brand when asked. Sample answers are shown in this demo.', calc: 'Answers collected weekly from the major assistants for brand and category prompts.' },
    tiers: { name: 'Creator tiers', labels: ['creator tiers', 'creator size mix'], def: 'Creators grouped by audience size.', calc: 'Nano < 10K · Micro 10K–100K · Mid 100K–1M · Macro 1M+ (followers on Instagram, subscribers on YouTube).' },
    cadence: { name: 'Posting cadence', labels: ['posting cadence'], def: 'How often a brand posts.', calc: 'Posts per week = posts in range ÷ weeks in range.' },
    stage: { name: 'Lifecycle stage', labels: ['stage', 'lifecycle', 'lifecycle stage', 'lifecycle mix'], def: 'Where a trend is in its life, so you know whether to join, ride or leave it.', calc: 'Accelerating: posts growing fast week-on-week. Emerging: new or low-volume with positive growth. Peak: high, steady volume. Decelerating: posts falling week-on-week. Dormant: little or no recent activity.' },
    score: { name: 'Opportunity score', labels: ['score', 'opportunity score'], def: 'A 0–100 score of how attractive a trend is to join right now.', calc: 'Blends lifecycle stage, week-on-week post growth, average engagement per post and creator saturation. Higher means earlier and less crowded.' },
    wow: { name: 'Week-on-week change', labels: ['wow'], def: 'How post volume changed vs the previous week.', calc: '(Posts this week − posts last week) ÷ posts last week × 100. “NEW” means the trend did not exist last week.' },
    tview: { name: 'Trends in view', labels: ['trends in view'], def: 'Number of trends in this category that match the filters you have selected.', calc: 'Count of trends after lifecycle and type filters.' },
    emacc: { name: 'Emerging + accelerating', labels: ['emerging + accelerating'], def: 'Trends that are early or growing fast — the best ones to join.', calc: 'Count of trends in the Emerging or Accelerating stage.' },
    tposts: { name: 'Posts in range', labels: ['posts in range'], def: 'Posts and videos that belong to the trends in view.', calc: 'Sum of posts across trends in view for the date range.' },
    tpart: { name: 'Creator participations', labels: ['creator participations'], def: 'How many creator-to-trend participations there were. A creator in 3 trends counts 3 times.', calc: 'Sum of distinct creators per trend across trends in view.' },
    tcreators: { name: 'Creators', labels: ['creators'], def: 'Distinct creators who posted in the trend.', calc: 'Count of unique creators with at least one post in the trend in the date range.' },
    tengr: { name: 'Engagement in range', labels: ['engagement in range', 'total eng.', 'total engagement'], def: 'All engagement earned by posts in the trends in view.', calc: 'Likes + comments + shares across trend posts in the date range.' },
    tavg: { name: 'Average engagement per post', labels: ['avg. engagement / post', 'avg. eng.', 'avg engagement / post'], def: 'How well a typical post in the trend performs.', calc: 'Total engagement ÷ posts.' },
    feat: { name: 'Featured creators', labels: ['featured creators'], def: 'Creators whose posts appear in the trends in view.', calc: 'Count of unique creators across trend posts.' },
    featp: { name: 'Featured posts', labels: ['featured posts'], def: 'Posts selected as representative of the trends.', calc: 'Count of posts surfaced for top creators and the gallery.' },
    avgf: { name: 'Average audience size', labels: ['avg. followers', 'avg. subscribers'], def: 'Typical audience of featured creators.', calc: 'Mean followers (Instagram) or subscribers (YouTube) of featured creators.' },
    multi: { name: 'Active in 2+ trends', labels: ['active in 2+ trends'], def: 'Creators who show up in more than one trend — good partners for always-on work.', calc: 'Count of creators with posts in two or more trends.' },
    tpresent: { name: 'Trends present in', labels: ['trends present in'], def: 'How many trends your brand is mentioned in.', calc: 'Count of trends with at least one brand mention, out of all trends in the category.' },
    tmention: { name: 'Brand mentions in trends', labels: ['brand mentions in trends'], def: 'How often your brand is mentioned inside trend posts.', calc: 'Count of trend posts that name, tag or show the brand.' },
    rankm: { name: 'Rank by mentions', labels: ['rank by mentions', 'your rank'], def: 'Where your brand sits among all brands mentioned in this category’s trends.', calc: 'Brands sorted by mention count; rank 1 is the most mentioned.' },
    smention: { name: 'Share of mentions', labels: ['share of mentions'], def: 'Your slice of all brand mentions in the category’s trends.', calc: 'Your mentions ÷ all brand mentions × 100.' },
    detected: { name: 'Brands detected', labels: ['brands detected'], def: 'Distinct brands found in trend posts.', calc: 'Count of unique brands detected across trend posts.' },
    mostm: { name: 'Most mentioned', labels: ['most mentioned'], def: 'The brand that appears most in trend posts.', calc: 'Brand with the highest share of mentions.' },
    totm: { name: 'Total mentions', labels: ['total mentions'], def: 'All brand mentions found in trend posts.', calc: 'Sum of brand mentions across all trends, all time in the category.' },
    thooks: { name: 'Top hooks', labels: ['top hooks'], def: 'The openings and devices creators use most in these trends.', calc: 'Share of listed hooks detected in the first seconds / first line of trend posts.' },
    tconcepts: { name: 'Top concepts', labels: ['top concepts'], def: 'The subjects and angles creators build content around.', calc: 'Share of listed concepts detected across trend posts.' },
    tformats: { name: 'Formats', labels: ['formats'], def: 'The content formats used by trend posts.', calc: 'Share of trend posts by format. Instagram: Reel, Carousel, Static, Story. YouTube: Shorts, Long-form, Live, Community.' },
    orgpaid: { name: 'Organic vs paid', labels: ['organic vs paid'], def: 'How much trend content is sponsored vs organic.', calc: 'Post-weighted share of posts with a paid-partnership label or detected sponsorship.' },
    topopp: { name: 'Top opportunities', labels: ['top opportunities'], def: 'Trends worth acting on first.', calc: 'Trends in view ranked by opportunity score, excluding dormant and decelerating trends.' },
    fastest: { name: 'Fastest growing trends', labels: ['fastest growing trends'], def: 'Trends whose post volume rose the most vs last week.', calc: 'Trends sorted by positive week-on-week post change.' },
    newtr: { name: 'New trends', labels: ['new trends'], def: 'Trends first detected in the current period.', calc: 'Trends with no posts in the previous period.' },
    movedup: { name: 'Moved into accelerating', labels: ['moved into accelerating'], def: 'Trends that graduated into the Accelerating stage this period.', calc: 'Trends whose stage changed to Accelerating vs the previous period.' },
    engain: { name: 'Biggest engagement gains', labels: ['biggest engagement gains'], def: 'Trends that added the most engagement vs the previous period.', calc: 'Current engagement − previous-period engagement, absolute.' },
    missing: { name: 'Live trends you’re missing from', labels: ['live trends you’re missing from', 'live trends you’re missing from'], def: 'Rising or peaking trends where your brand has no mentions yet.', calc: 'Trends in Emerging, Accelerating or Peak with zero brand mentions, ranked by opportunity score.' },
    showup: { name: 'Where you show up', labels: ['where you show up'], def: 'The trends that account for your brand mentions.', calc: 'Your mentions per trend ÷ your total mentions.' },
    where: { name: 'Where they are', labels: ['where they are'], def: 'Geography of featured creators.', calc: 'Share of creators with a known location, by state.' },
    benchmark: { name: 'Benchmark', labels: ['benchmark'], def: 'Side-by-side comparison of every brand in the competitor set on the selected platform.', calc: 'Views, engagement rate, cadence, sentiment and share of voice for the date range.' }
  };
  var byLabel = {};
  Object.keys(M).forEach(function (k) { M[k].labels.forEach(function (l) { byLabel[l] = k; }); });
  G.metricKey = function (text) { return byLabel[String(text || '').replace(/\s+/g, ' ').trim().toLowerCase()]; };

  G.info = function (key) { return M[key] ? '<button type="button" class="info" data-info="' + key + '" aria-label="What is ' + G.esc(M[key].name) + '?">i</button>' : ''; };

  /* popover */
  var pop;
  function hide() { if (pop) { pop.remove(); pop = null; } }
  function show(btn) {
    hide(); var m = M[btn.dataset.info]; if (!m) return;
    var p = G.state.platform, note = m[p];
    pop = document.createElement('div'); pop.className = 'infopop'; pop.setAttribute('role', 'tooltip');
    pop.innerHTML = '<b class="h">' + G.esc(m.name) + '</b>' + G.esc(m.def) + '<span class="k">How it’s calculated</span>' + G.esc(m.calc) + (note ? '<span class="k">On ' + G.platName(p) + '</span>' + G.esc(note) : '');
    document.body.appendChild(pop);
    var r = btn.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    var left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
    var top = r.bottom + 8; if (top + h > window.innerHeight - 8) top = Math.max(8, r.top - h - 8);
    pop.style.left = left + 'px'; pop.style.top = top + 'px';
  }
  document.addEventListener('mouseover', function (e) { var b = e.target.closest && e.target.closest('.info'); if (b) show(b); });
  document.addEventListener('mouseout', function (e) { if (e.target.closest && e.target.closest('.info')) hide(); });
  document.addEventListener('focusin', function (e) { if (e.target.classList && e.target.classList.contains('info')) show(e.target); });
  document.addEventListener('focusout', hide);
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.info'); if (b) { e.stopPropagation(); e.preventDefault(); show(b); } else hide(); }, true);
  window.addEventListener('scroll', hide, true);

  /* auto-decorate labels in a root */
  G.decorate = function (root) {
    root = root || document;
    var sel = 'h3, .lbl, .kpi .l > span:first-child, th, .card-h .sub, .sect-h h2, .rowbar .n, .stat-row span, .fgroup > summary, [data-metric]';
    root.querySelectorAll(sel).forEach(function (el) {
      if (el.querySelector('.info')) return;
      var own = el.cloneNode(true); own.querySelectorAll('.pill,.info').forEach(function (n) { n.remove(); });
      var key = el.dataset.metric || G.metricKey(own.textContent);
      if (!key || (el.matches('.rowbar .n') && false)) return;
      el.insertAdjacentHTML('beforeend', G.info(key));
    });
  };
  var wire = G.wire;
  G.wire = function (root) { wire(root); G.decorate(root); };
})(window.G5 = window.G5 || {});
