/* Metric glossary + (i) info popovers. Labels anywhere on the page that match a metric are decorated automatically. */
(function (G) {
  var M = G.metrics = {
    views: { name: 'Views', labels: ['views', 'avg views', 'expected views', 'views delivered', 'total views'], def: 'The number of times your content was played or shown. Views is one metric across every format, and it replaces the older Impressions and Plays.', calc: 'Sum of views on all tracked posts in the selected date range. Organic and boosted views are both counted.', ig: 'Instagram: matches Meta’s Views metric (Reels, feed posts and Stories). It is Meta’s own number for creators who have connected their account to Galleri5, and a Galleri5 estimate for everyone else. Meta still labels Views as “in development”.', yt: 'YouTube: matches YouTube’s view count. A view is counted the moment a video starts to play, with no minimum watch time. That has applied to Shorts since 31 March 2025 and applies to long-form videos and live streams from 24 August 2026, so earlier long-form views were counted more strictly. YouTube’s stricter older count is a separate metric called “engaged views”.' },
    legacy: { name: 'Impressions and Plays (retired)', labels: ['impressions', 'plays', 'play rate', 'avg. play rate'], def: 'Older terms for how often content was seen or played. Meta retired both in April 2025 and replaced them with Views, so Galleri5 now reports a single Views number.', calc: 'Read “Impressions” or “Plays” in an older report as “Views”. Do not add Views to old Impressions or Plays figures.', ig: 'Instagram: Meta no longer provides Impressions for content published after 2 July 2024, or Plays for any content.', yt: 'YouTube: “Impressions” on YouTube means thumbnail impressions, a different measure (how often a thumbnail was shown). Galleri5 does not report it, and it is not the same as Instagram’s retired Impressions.' },
    engagements: { name: 'Engagements', labels: ['engagements'], def: 'The total number of actions people take on your content.', calc: 'Likes + comments + shares + saves, minus unlikes, unsaves and deleted comments, across tracked posts in the date range. Organic and boosted activity are both counted.', ig: 'Instagram: matches Meta’s total interactions for creators who have connected their account to Galleri5. For everyone else, saves and shares are not visible, so it is likes + comments only. On Stories, engagements are replies.', yt: 'YouTube: likes + comments + shares, where shares are taps on YouTube’s Share button. YouTube does not make shares public, so for channels that have not connected to Galleri5 engagements are likes + comments only.' },
    er: { name: 'Engagement rate (by views)', labels: ['engagement rate', 'eng. rate', 'er', 'eng. rate %', 'er %', 'min engagement rate'], def: 'How strongly viewers respond to content: engagements as a share of views. Because it divides by views rather than followers, Reels, posts and Stories can be compared fairly.', calc: 'Engagements ÷ Views × 100 for the selected date range, compared with the previous period of equal length.', ig: 'Instagram: the dashboards use views, not followers, so Reels and static posts are comparable.', yt: 'YouTube: calculated on views, so Shorts and long-form are comparable.', note: 'Creator Discovery uses engagement rate by followers instead. Meta does not publish an engagement rate, so both versions are Galleri5 calculations built on Meta’s counts.' },
    erf: { name: 'Engagement rate (by followers)', labels: ['engagement rate (by followers)', 'avg. er', 'avg er'], def: 'How much of a creator’s audience engages with their content: engagements as a share of followers. This is Galleri5’s standard creator engagement rate.', calc: 'For each post: Engagements ÷ Followers × 100. A creator’s ER is the average across their posts. Avg ER weights each post by its engagements, so bigger posts count for more.', ig: 'Instagram: followers at the time of the post.', yt: 'YouTube: subscribers at the time of the video.', note: 'The Brand, Campaign and Competitor dashboards show engagement rate by views instead.' },
    vr: { name: 'View rate', labels: ['view rate', 'avg. view rate'], def: 'How many views a post earns relative to the creator’s audience size.', calc: 'Views ÷ Followers × 100 for each post. Averaged across posts; Avg view rate weights each post by its views.' },
    rr: { name: 'Reach rate', labels: ['reach rate', 'avg. reach rate'], def: 'What share of a creator’s audience a post reaches.', calc: 'Reach ÷ Followers × 100 for each post. Averaged across posts; Avg reach rate weights each post by its reach.' },
    replies: { name: 'Story replies', labels: ['story replies', 'replies'], def: 'The number of replies people sent to a Story, including text replies and quick-reaction replies. Replies are the engagement count for Stories.', calc: 'Total replies on the Story.', ig: 'Instagram: matches Meta’s Story replies. Story data is only available for 24 hours, so Galleri5 captures Stories twice a day. Meta returns 0 replies for Stories posted by users in Europe and Japan.' },
    traffic: { name: 'Traffic', labels: ['traffic', 'visitors'], def: 'Clicks on a creator’s Galleri5 redirect link. Visitors counts unique clicks only.', calc: 'Traffic = total clicks on the link. Visitors = unique clicks on the link.', note: 'Only available when creators use redirect links created in Galleri5. Meta only reports link taps for Stories, so redirect links are the way to measure clicks from bios and posts.' },
    reach: { name: 'Reach', labels: ['reach'], def: 'Estimated number of unique accounts that saw your content at least once. Always lower than or equal to Views.', calc: 'Each post’s reach, added together across tracked posts in the date range. The same person can be counted once per post, so a total can be higher than the number of different people reached.', ig: 'Instagram: matches Meta’s Reach, which Meta labels “estimated”. Treat it as a close approximation, not an exact count. Where Meta’s figure looks wrong (for example, reach lower than likes), Galleri5 estimates it. Meta counts accounts that saw the content including in ads, so organic and boosted reach are both counted.', yt: 'YouTube: matches YouTube’s “unique viewers”, an estimate of how many different people watched. Someone who watches several videos, or on several devices, counts once. Only available for channels connected to Galleri5; Galleri5 estimates it for others.' },
    sov: { name: 'Share of voice', labels: ['share of voice', 'sov', 'your sov', 'your share of voice'], def: 'Your slice of attention in the competitor set you are tracking.', calc: 'Your views ÷ (your views + tracked competitors’ views) × 100 on the selected platform and date range.', ig: 'Instagram: based on views of posts matching each brand’s tracked handles and hashtags.', yt: 'YouTube: based on views of videos and Shorts matching each brand’s tracked channels and keywords.' },
    sent: { name: 'Net sentiment', labels: ['net sentiment', 'sentiment'], def: 'The balance of positive vs negative reaction to your brand.', calc: 'Positive mentions % − Negative mentions %. Each comment and caption is classified as positive, negative or neutral from the words used. Neutral mentions are excluded from the result.', ig: 'Instagram: comments on tracked posts and captions that mention the brand.', yt: 'YouTube: comments on tracked videos and Shorts, plus titles and descriptions that mention the brand.' },
    posi: { name: 'Positive sentiment', labels: ['positive sentiment', 'positive', 'positive %', 'positive mentions'], def: 'Share of mentions classified as positive.', calc: 'Positive mentions ÷ all classified mentions × 100.' },
    nega: { name: 'Negative sentiment', labels: ['negative', 'negative %', 'negative mentions'], def: 'Share of mentions classified as negative.', calc: 'Negative mentions ÷ all classified mentions × 100.' },
    health: { name: 'Brand health score', labels: ['brand health /10', 'brand health score', 'health score', 'health'], def: 'A 0–10 summary of how the brand is doing on the selected platform.', calc: 'Starts from a 6.2 baseline, then adds net sentiment above 60, views growth vs the previous period and the change in engagement rate. Clamped between 3 and 9.6.' },
    followers: { name: 'Followers gained', labels: ['followers gained', 'followers', 'follower count'], def: 'Net new followers over the date range.', calc: 'Followers at end of range − followers at start of range.', ig: 'Instagram: net change in followers of the tracked brand account. Meta does not report follower figures for professional accounts with fewer than 100 followers.' },
    subs: { name: 'Subscribers gained', labels: ['subscribers gained', 'subscribers', 'subs'], def: 'Net new subscribers over the date range.', calc: 'Subscribers at end of range − subscribers at start of range.', yt: 'YouTube: subscribers gained minus subscribers lost on the tracked channel. YouTube rounds public subscriber counts down to three significant figures (for example 1.23M) and some channels hide them, so exact changes are only visible for connected channels.' },
    watch: { name: 'Watch time', labels: ['watch time', 'watch time (hrs)', 'watch hours'], def: 'Total time viewers spent watching your content.', calc: 'Sum of minutes watched across videos and Shorts ÷ 60, in hours.', yt: 'YouTube only. Matches YouTube’s estimated minutes watched. YouTube shares watch time only with the channel owner, so it is available for connected channels.' },
    avd: { name: 'Average view duration', labels: ['avg. view duration', 'avg view duration', 'average view duration'], def: 'How long the average playback of a video lasts.', calc: 'The average length of a playback, in seconds. YouTube calculates it from engaged views and their watch time, so it will not match watch time ÷ Views exactly.', yt: 'YouTube only. Available for connected channels.' },
    posts: { name: 'Posts', labels: ['posts', 'posts/wk', 'posts / week', 'your posts / week', 'creators / posts', 'posts & videos'], def: 'Number of posts or videos published by the tracked handles in the date range. Per-week figures divide by the number of weeks in the range.', calc: 'Count of tracked posts in the date range.' },
    campaigns: { name: 'Active campaigns', labels: ['active campaigns'], def: 'Campaigns with status Active that track the selected platform.', calc: 'Count of active campaigns that include this platform.' },
    goal: { name: 'Delivery vs goal', labels: ['delivery vs goal', 'goal progress', 'pacing', 'of goal', 'delivered'], def: 'How much of the campaign’s views goal has been delivered.', calc: 'Views delivered ÷ views goal × 100. “Behind plan” means below 85%.' },
    proj: { name: 'Projected views', labels: ['projected'], def: 'Where the campaign will land at the current run-rate.', calc: 'Average daily views so far × total campaign days.' },
    spend: { name: 'Spend', labels: ['spend'], def: 'Estimated creator fees for content delivered so far.', calc: 'Sum of agreed or estimated fees per delivered post. Excludes platform ad spend.' },
    cpv: { name: 'Cost per view', labels: ['cost per view', 'cpv', 'avg. cost per view'], def: 'What each view cost you.', calc: 'Creator spend ÷ views delivered, in ₹.' },
    fit: { name: 'Brand-fit score', labels: ['brand-fit', 'brand-fit score', 'fit', 'min brand-fit score', 'brand-fit score'], def: 'How well a creator matches your brand, scored 0–100.', calc: 'Weighted blend of niche match, audience overlap with your target audience, authenticity and brand-safety signals.' },
    cost: { name: 'Estimated cost per post', labels: ['cost', 'cost per post', 'est. cost', 'estimated cost', 'max cost per post'], def: 'Estimated fee for one post.', calc: 'Modelled from audience size, engagement and typical rate cards. An estimate, not a quote.' },
    brandm: { name: 'Brand mentions', labels: ['brand mentions'], def: 'Whether a creator has mentioned your brand or your rivals in their content.', calc: 'Count of posts and videos in the last 12 months that tag or name the brand.' },
    emv: { name: 'Earned value', labels: ['earned value', 'earned media value', 'est. media value', 'est. value'], def: 'The estimated media value of the views you received.', calc: 'Views × ₹0.22 benchmark value per view.' },
    roi: { name: 'Return', labels: ['return', 'return (×)', 'return (x)', 'return on spend'], def: 'Earned value per rupee spent.', calc: 'Earned media value ÷ cost. Earned media value = views × ₹0.22 benchmark value per view (adjusted by brand-fit for creators not yet booked).' },
    auth: { name: 'Authenticity', labels: ['authenticity', 'min authenticity'], def: 'Audience quality score, 0–100.', calc: 'Estimated share of real, active followers from engagement patterns, follower-growth shape and comment quality. Higher is better.' },
    paid: { name: 'Paid share', labels: ['paid share', 'paid content share', 'paid'], def: 'Share of content that is sponsored.', calc: 'Posts with a paid-partnership label or detected sponsorship ÷ all posts × 100.', ig: 'Instagram: the “Paid partnership” label.', yt: 'YouTube: the “includes paid promotion” disclosure.' },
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
    tformats: { name: 'Formats', labels: ['formats'], def: 'The content formats used by trend posts.', calc: 'Share of trend posts by format. Instagram: Reel, Carousel, Static, Story. YouTube: Shorts, Long-form video, Live.' },
    orgpaid: { name: 'Organic vs paid', labels: ['organic vs paid'], def: 'How much trend content is sponsored vs organic.', calc: 'Post-weighted share of posts with a paid-partnership label or detected sponsorship.' },
    topopp: { name: 'Top opportunities', labels: ['top opportunities'], def: 'Trends worth acting on first.', calc: 'Trends in view ranked by opportunity score, excluding dormant and decelerating trends.' },
    fastest: { name: 'Fastest growing trends', labels: ['fastest growing trends'], def: 'Trends whose post volume rose the most vs last week.', calc: 'Trends sorted by positive week-on-week post change.' },
    newtr: { name: 'New trends', labels: ['new trends'], def: 'Trends first detected in the current period.', calc: 'Trends with no posts in the previous period.' },
    movedup: { name: 'Moved into accelerating', labels: ['moved into accelerating'], def: 'Trends that graduated into the Accelerating stage this period.', calc: 'Trends whose stage changed to Accelerating vs the previous period.' },
    engain: { name: 'Biggest engagement gains', labels: ['biggest engagement gains'], def: 'Trends that added the most engagement vs the previous period.', calc: 'Current engagement − previous-period engagement, absolute.' },
    missing: { name: 'Live trends you’re missing from', labels: ['live trends you’re missing from', 'live trends you’re missing from'], def: 'Rising or peaking trends where your brand has no mentions yet.', calc: 'Trends in Emerging, Accelerating or Peak with zero brand mentions, ranked by opportunity score.' },
    showup: { name: 'Where you show up', labels: ['where you show up'], def: 'The trends that account for your brand mentions.', calc: 'Your mentions per trend ÷ your total mentions.' },
    where: { name: 'Where they are', labels: ['where they are'], def: 'Geography of featured creators.', calc: 'Share of creators with a known location, by state.' },
    benchmark: { name: 'Benchmark', labels: ['benchmark'], def: 'Side-by-side comparison of every brand in the competitor set on the selected platform.', calc: 'Views, engagement rate, cadence, sentiment and share of voice for the date range.' },
    activef: { name: 'Active follower %', labels: ['active follower %', 'active followers'], def: 'The share of a creator’s followers who use the platform on a typical day.', calc: 'Followers active on the platform on a given day ÷ total followers × 100.' },
    genres: { name: 'Genres and interests', labels: ['genres', 'interests', 'genre', 'creator genres'], def: 'The top topics a creator posts about. Genres describe the creator’s main content categories; interests describe the finer subjects within them.', calc: 'The five most frequent genres and the five most frequent interests across the creator’s content.' },
    audience: { name: 'Audience gender, age and location', labels: ['audience gender', 'audience age', 'audience location', 'audience'], def: 'Who follows the creator: the gender, age range and location of the follower base.', calc: 'Percentage split of followers by gender, age band and location.', ig: 'Instagram: Meta’s audience data for creators who have connected their account to Galleri5; a Galleri5 estimate, based on similar creators, for everyone else. Meta only provides it for accounts with 100 or more followers, and it can lag by up to 48 hours.', yt: 'YouTube: viewer demographics are shared by YouTube only with the channel owner, so they are available for connected channels and estimated for others.' },
    similar: { name: 'Similar accounts', labels: ['similar accounts', 'similar creators'], def: 'Creators in the same category, genre or interest as the one you are viewing.', calc: 'Matched on category, genre, interests and audience profile.' },
    avgpost: { name: 'Average views per post', labels: ['avg. views / post', 'avg. views per post'], def: 'How many views a typical post of yours earns.', calc: 'Total views on your own posts in the date range ÷ number of posts.' },
    sharesk: { name: 'Shares per 1,000 views', labels: ['shares per 1k views'], def: 'How often people pass your content on, a signal of virality.', calc: 'Shares ÷ views × 1,000 on your own posts.' },
    replyrate: { name: 'Reply rate', labels: ['reply rate'], def: 'The share of comments on your posts that your team answered.', calc: 'Comments with a reply from your handle ÷ all comments, in the date range.' },
    crmention: { name: 'Creators mentioning you', labels: ['creators mentioning you'], def: 'Creators who posted content that mentions your brand, tags your handle or uses your hashtags.', calc: 'Count of distinct creators with at least one matching post in the date range.' },
    viewsdriven: { name: 'Views driven by creators', labels: ['views driven'], def: 'Views earned by creator posts that mention your brand.', calc: 'Sum of views on matching creator posts in the date range.' },
    pvisits: { name: 'Profile visits', labels: ['profile visits'], def: 'How often people opened your profile after seeing your content.', calc: 'Estimated from your views and engagement until a platform insights connection is added.' },
    sessions: { name: 'Estimated site sessions', labels: ['est. site sessions', 'estimated site sessions'], def: 'Visits to your website that likely came from your social content.', calc: 'Link clicks × a typical landing rate. An estimate, not a measured count.', note: 'Connect Google Analytics to replace this with actual sessions.' },
    searchlift: { name: 'Branded search lift', labels: ['branded search lift', 'search interest lift'], def: 'How much more people searched for your brand name compared with the previous period.', calc: 'Estimated from the change in your views and engagement. An estimate, not a Google Trends reading.' },
    bench: { name: 'Category median', labels: ['category median'], def: 'The typical value for brands in your category on the same platform, so you can tell whether a number is good.', calc: 'Galleri5 estimate from tracked brands in your category.' },
    comments: { name: 'Comments analysed', labels: ['comments analysed'], def: 'Comments on your own posts that Galleri5 read and classified for sentiment and themes.', calc: 'Count of comments on your posts in the date range.' },
    token: { name: 'Connected vs estimated creators', labels: ['connected accounts', 'token-authorized'], def: 'Creators can connect their Instagram account to Galleri5. Connected creators’ numbers come straight from Meta. For everyone else, Galleri5 estimates the numbers it cannot see.', calc: 'Estimates blend each creator’s public engagement and views with similar connected creators (matched on genre, region and follower profile). Galleri5 testing shows estimates are within 10% of actual more than 95% of the time.', ig: 'Instagram: views, reach and audience data need a connected account. Without one, Galleri5 estimates them.', yt: 'YouTube: views, likes, comments and subscriber counts are public for any channel. Shares, watch time, unique viewers and audience data are only visible for connected channels, and Galleri5 estimates them for others.', note: 'Connections can lapse, for example after a password change, so a creator may need to reconnect.' }
  };
  /* Where each metric appears (for the glossary) and who defines it. Order in `in` follows the sidebar. */
  var P = { brand: 'Brand Dashboard', campaigns: 'Campaign Insights', competitors: 'Competitor Insights', topics: 'Topic Insights', trends: 'Trend Insights', creators: 'Creator Discovery' };
  G.dashboards = P;
  var IN = {
    views: ['brand', 'campaigns', 'competitors', 'topics', 'trends', 'creators'], legacy: [], engagements: ['brand', 'campaigns', 'topics'], er: ['brand', 'campaigns', 'competitors'], erf: ['creators'], vr: [], rr: [], replies: [], traffic: ['campaigns'], reach: ['brand', 'topics'],
    sov: ['competitors'], sent: ['brand', 'campaigns', 'competitors', 'topics'], posi: ['brand', 'campaigns', 'topics'], nega: ['brand', 'campaigns', 'topics'], health: ['brand', 'topics'], followers: ['brand', 'competitors', 'creators', 'trends'], subs: ['brand', 'competitors', 'creators', 'trends'],
    watch: ['brand'], avd: ['brand'], posts: ['brand', 'campaigns', 'competitors', 'topics', 'trends', 'creators'], campaigns: ['campaigns'], goal: ['brand', 'campaigns'], proj: ['campaigns'], spend: ['campaigns', 'competitors', 'creators'], cpv: ['brand', 'campaigns', 'creators'],
    fit: ['campaigns', 'topics', 'creators'], cost: ['brand', 'campaigns', 'topics', 'creators'], brandm: ['creators', 'trends'], emv: ['campaigns', 'creators'], roi: ['brand', 'campaigns', 'competitors', 'topics', 'trends', 'creators'], auth: ['topics', 'creators'], paid: ['campaigns', 'competitors', 'trends', 'creators'], organic: ['campaigns', 'competitors', 'trends', 'creators'],
    clicks: ['campaigns'], atc: ['campaigns'], orders: ['campaigns'], cpo: ['campaigns'], mentions: ['topics', 'trends', 'creators'], share: ['topics'], growth: ['brand', 'topics', 'trends'], heat: ['brand'], aiq: [], tiers: ['topics', 'trends'], cadence: ['competitors'],
    stage: ['trends'], score: ['trends', 'creators'], wow: ['trends'], tview: ['trends'], emacc: ['trends'], tposts: ['trends'], tpart: ['trends'], tcreators: ['brand', 'campaigns', 'competitors', 'topics', 'trends', 'creators'], tengr: ['trends'], tavg: ['trends'], feat: ['trends'], featp: ['trends'], avgf: ['trends'], multi: ['trends'],
    tpresent: ['trends'], tmention: ['trends'], rankm: ['trends'], smention: ['topics', 'trends'], detected: ['trends'], mostm: ['trends'], totm: ['trends'], thooks: ['trends'], tconcepts: ['trends'], tformats: ['competitors', 'trends'], orgpaid: ['trends'], topopp: ['trends'], fastest: ['trends'], newtr: ['trends'], movedup: ['trends'], engain: ['trends'], missing: ['trends'], showup: ['trends'], where: ['trends'],
    benchmark: ['brand', 'competitors'], avgpost: ['brand'], sharesk: ['brand'], replyrate: ['brand'], crmention: ['brand'], viewsdriven: ['brand'], pvisits: ['brand'], sessions: ['brand'], searchlift: ['brand'], bench: ['brand'], comments: ['brand'], activef: ['creators'], genres: ['creators'], audience: ['creators'], similar: ['creators'], token: ['creators']
  };
  /* Worked examples, one per metric. Illustrative numbers, not real customer data. */
  var EX = {
    views: 'A brand posts 3 Reels in the range with 40,000, 25,000 and 15,000 views. Views = 40,000 + 25,000 + 15,000 = 80,000. If one Reel was boosted, its boosted views are already included.',
    legacy: 'An old report says “Impressions: 50,000”. In the new dashboard the same idea is Views. Do not add the old 50,000 to a new Views figure of 30,000 to get 80,000.',
    engagements: 'One post has 1,200 likes, 90 comments, 40 shares and 70 saves, minus 10 unlikes: 1,200 + 90 + 40 + 70 − 10 = 1,390 engagements. For a creator who has not connected their account, shares and saves are not visible, so it is 1,200 + 90 = 1,290.',
    er: '1,390 engagements ÷ 80,000 views × 100 = 1.74%. If the previous period of equal length was 1.50%, the card shows +0.24 points.',
    erf: 'Post A: 1,390 engagements ÷ 50,000 followers × 100 = 2.78%. Post B: 600 ÷ 50,000 × 100 = 1.20%. The creator’s ER is the average, (2.78 + 1.20) ÷ 2 = 1.99%. Avg ER weights by engagements: (1,390 × 2.78 + 600 × 1.20) ÷ (1,390 + 600) = 2.30%.',
    vr: 'A post gets 90,000 views and the creator has 50,000 followers: 90,000 ÷ 50,000 × 100 = 180%. A view rate above 100% means the post travelled beyond the creator’s own followers.',
    rr: 'A post reaches 35,000 accounts and the creator has 50,000 followers: 35,000 ÷ 50,000 × 100 = 70%.',
    replies: 'A Story receives 18 text replies and 12 quick-reaction replies. Story replies = 18 + 12 = 30, so engagements on that Story = 30.',
    traffic: 'A creator’s redirect link is clicked 1,200 times, by 900 different people. Traffic = 1,200 and Visitors = 900.',
    reach: 'Post A reaches 30,000 accounts and Post B reaches 20,000. Reach = 30,000 + 20,000 = 50,000. If 5,000 people saw both posts they are counted twice, so only 45,000 different people were actually reached.',
    sov: 'Your brand gets 600,000 views, and two tracked competitors get 900,000 and 500,000. Share of voice = 600,000 ÷ (600,000 + 900,000 + 500,000) × 100 = 30%.',
    sent: 'Of 1,000 classified mentions, 62% are positive and 14% negative (24% neutral). Net sentiment = 62 − 14 = +48.',
    posi: '620 of 1,000 classified mentions are positive: 620 ÷ 1,000 × 100 = 62%.',
    nega: '140 of 1,000 classified mentions are negative: 140 ÷ 1,000 × 100 = 14%.',
    health: 'Illustrative only; the weights are internal. Start at the 6.2 baseline. Net sentiment of +72 is above 60, views grew 18% and engagement rate rose 0.4 points, so each adds to the score and it might land at 7.6. The result is always kept between 3 and 9.6.',
    followers: 'A brand account had 120,000 followers on 1 October and 123,400 on 31 October. Followers gained = 123,400 − 120,000 = 3,400.',
    subs: 'A channel gained 2,100 subscribers and lost 300 in the range. Subscribers gained = 2,100 − 300 = 1,800. Equivalent to 501,800 at the end minus 500,000 at the start.',
    watch: 'Videos and Shorts were watched for 90,000 minutes in total. Watch time = 90,000 ÷ 60 = 1,500 hours.',
    avd: 'YouTube reports that the average playback of a video lasted 42 seconds. This is not 1,500 hours ÷ views, because YouTube works it out from engaged views and their watch time.',
    posts: 'A brand published 12 posts in a 4-week range. Posts = 12, and posts per week = 12 ÷ 4 = 3.',
    campaigns: 'Of 9 campaigns, 4 have status Active and track Instagram. Active campaigns on Instagram = 4.',
    goal: 'The goal is 2,000,000 views and 1,300,000 have been delivered: 1,300,000 ÷ 2,000,000 × 100 = 65%. If time elapsed says it should be at 80%, 65% is below 85% of plan, so it shows “Behind plan”.',
    proj: 'After 10 days a campaign has 500,000 views, so it averages 50,000 a day. For a 30-day campaign: 50,000 × 30 = 1,500,000 projected views.',
    spend: 'Three delivered posts were agreed at ₹40,000, ₹25,000 and ₹15,000. Spend = ₹80,000. Ad spend on boosting is not included.',
    cpv: '₹80,000 of creator spend ÷ 1,600,000 views delivered = ₹0.05 per view.',
    fit: 'Illustrative only. A beauty creator scores high on niche match and audience overlap, has strong authenticity and no brand-safety flags, so the blend comes out at 84/100. A gaming creator for the same brand might blend to 41/100.',
    cost: 'Illustrative only. A creator with 200,000 followers and steady engagement might be modelled at about ₹45,000 per post, based on typical rate cards. The real fee is whatever you agree with the creator.',
    brandm: 'In the last 12 months a creator posted 7 videos that tag or name your brand and 3 that name a rival. Brand mentions for your brand = 7.',
    emv: '1,600,000 views × ₹0.22 per view = ₹352,000 of earned media value.',
    roi: '₹352,000 of earned media value ÷ ₹80,000 spend = 4.4×. Every rupee spent earned about ₹4.40 of media value.',
    auth: 'Illustrative only. A creator whose followers grow steadily, who gets varied comments, and whose engagement fits their size might score 88/100. A creator with a sudden follower spike and repetitive emoji-only comments might score 45/100.',
    paid: '4 of a creator’s 20 posts carry a paid-partnership label: 4 ÷ 20 × 100 = 20% paid share.',
    organic: 'If paid share is 20%, organic share = 100% − 20% = 80%.',
    clicks: 'Creators share UTM-tagged links that were clicked 3,500 times during the campaign. Link clicks = 3,500.',
    atc: 'Of those visits, 420 sessions added a product to the cart. Add to cart = 420.',
    orders: '96 purchases were completed by people whose last click was a tracked link. Orders = 96.',
    cpo: '₹80,000 of creator spend ÷ 96 orders = ₹833 per order.',
    mentions: 'On the selected platform, 1,850 posts and videos in the range matched the topic’s keywords or hashtags. Mentions = 1,850.',
    share: 'A topic has 5,000 mentions in total and 1,250 are assigned to the theme “price”: 1,250 ÷ 5,000 × 100 = 25% theme share.',
    growth: 'A topic had 4,000 mentions last period and 5,000 this period: (5,000 − 4,000) ÷ 4,000 × 100 = +25%.',
    heat: 'Illustrative only. From your recent posts, the 6–8 pm block on Fridays earns 1.8× your average engagement, so it shows darkest. A 2–4 am Monday block earns 0.2×, so it shows lightest.',
    aiq: 'Illustrative only. Each week the same prompt, for example “What are the best budget skincare brands in India?”, is put to the major AI assistants and their answers are stored. The dashboard shows how each one describes your brand.',
    tiers: 'A creator with 8,000 followers is Nano, 45,000 is Micro, 600,000 is Mid and 2,500,000 is Macro. On YouTube the same bands apply to subscribers.',
    cadence: 'A brand posted 18 times in a 6-week range: 18 ÷ 6 = 3 posts per week.',
    stage: 'Illustrative only. A sound with 200 posts last week and 450 this week (+125%) is Accelerating. A trend with 3,000 steady posts every week is Peak. One that fell from 800 to 300 posts is Decelerating.',
    score: 'Illustrative only; the blend is internal. A trend that is Accelerating, up 125% week-on-week, with strong engagement per post and few creators so far might score 86/100. A crowded Peak trend with flat growth might score 38/100.',
    wow: '200 posts last week and 450 this week: (450 − 200) ÷ 200 × 100 = +125%. If last week had 0 posts, the trend shows “NEW”.',
    tview: 'A category has 40 trends. After you filter to the Emerging and Accelerating stages, 12 match. Trends in view = 12.',
    emacc: 'Of the 12 trends in view, 5 are Emerging and 4 are Accelerating. Emerging + accelerating = 9.',
    tposts: 'The 12 trends in view have 300, 450, 120 and so on, adding up to 6,800 posts in the range. Posts in range = 6,800.',
    tpart: 'Creator X posted in 3 trends and Creator Y in 1. Creator participations = 3 + 1 = 4, even though there are only 2 creators.',
    tcreators: 'In a trend, 5 creators posted a total of 14 times. Creators = 5, because each creator counts once however often they posted.',
    tengr: 'Trend posts earned 120,000 likes, 9,000 comments and 6,000 shares: total engagement = 135,000.',
    tavg: '135,000 total engagement ÷ 450 posts = 300 engagements per post.',
    feat: 'Across the trend posts, 38 different creators appear. Featured creators = 38.',
    featp: 'The gallery and top-creator lists surface 24 representative posts. Featured posts = 24.',
    avgf: 'Four featured creators have 20,000, 50,000, 80,000 and 150,000 followers: (20,000 + 50,000 + 80,000 + 150,000) ÷ 4 = 75,000 average audience.',
    multi: 'Of 38 featured creators, 9 posted in two or more trends. Active in 2+ trends = 9.',
    tpresent: 'Your brand is mentioned in 6 of the 12 trends in the category. Trends present in = 6 of 12.',
    tmention: 'Across all trends, 85 trend posts name, tag or show your brand. Brand mentions in trends = 85.',
    rankm: 'Brand A has 210 mentions, you have 85 and Brand C has 60. Sorted by mentions you are rank 2.',
    smention: 'You have 85 mentions out of 500 total brand mentions: 85 ÷ 500 × 100 = 17%.',
    detected: 'Trend posts mention 31 different brand names. Brands detected = 31.',
    mostm: 'Brand A has 210 of 500 mentions (42%), the highest share, so Most mentioned = Brand A.',
    totm: 'Brand A 210 + you 85 + Brand C 60 + other brands 145 = 500 total mentions across all trends in the category.',
    thooks: 'Of 20 sampled trend posts, 9 open with a question in the first line: 9 ÷ 20 × 100 = 45%, so “Question hook” shows 45%.',
    tconcepts: 'Of 20 sampled trend posts, 6 are built around “before and after”: 6 ÷ 20 × 100 = 30%.',
    tformats: 'Of 200 trend posts on Instagram, 120 are Reels, 50 Carousels, 25 Static and 5 Stories: Reel 60%, Carousel 25%, Static 12.5%, Story 2.5%.',
    orgpaid: 'Trend A has 100 posts with 10% paid, and Trend B has 300 posts with 30% paid. Post-weighted paid share = (100 × 10% + 300 × 30%) ÷ 400 = 25%, so organic is 75%.',
    topopp: 'Four trends have opportunity scores 86, 72, 55 and 38, and the 38 one is Decelerating. The list shows 86, 72 and 55 in that order and leaves out the 38.',
    fastest: 'Trend A grew +125% week-on-week, Trend B +40% and Trend C −10%. The list shows A, then B. C is not growing, so it is left out.',
    newtr: 'A sound had 0 posts last period and 35 this period. It is a new trend.',
    movedup: 'Last period a trend was Emerging and this period it is Accelerating, so it counts as moved into Accelerating.',
    engain: 'A trend earned 40,000 engagements last period and 70,000 this period: 70,000 − 40,000 = +30,000. Trends are ranked by this absolute gain.',
    missing: 'A trend is Accelerating and has 0 mentions of your brand, so it is listed. Another trend where you already have 12 mentions, or a Dormant one, is not.',
    showup: 'You have 85 mentions in total: 51 in Trend A and 34 in Trend B. Trend A = 51 ÷ 85 = 60%, Trend B = 34 ÷ 85 = 40%.',
    where: 'Of 38 featured creators, 30 have a known location and 12 of those are in Maharashtra: 12 ÷ 30 × 100 = 40%.',
    benchmark: 'The table shows each brand for the same dates: for example you with 600,000 views, 1.7% engagement rate, 3 posts a week, +48 sentiment and 30% share of voice, next to each competitor’s figures.',
    activef: '36,000 of a creator’s 50,000 followers used the platform on a typical day: 36,000 ÷ 50,000 × 100 = 72%.',
    genres: 'A creator’s content is mostly Beauty, Lifestyle, Fashion, Travel and Food, which become their top five genres. The five most frequent interests might be Skincare, Makeup, Cafes and so on.',
    audience: 'A creator’s followers are 70% women and 30% men, 55% aged 18–24, and 22% in Mumbai. These are splits of the follower base and each set adds up to 100%.',
    similar: 'You open a skincare creator who is in the Beauty category with a Skincare interest and mostly 18–24 women followers. Similar accounts lists other creators who match on those.',
    token: 'Creator A connected their Instagram, so their views and reach come straight from Meta. Creator B has not, so their reach is estimated from similar connected creators. If the estimate says 50,000 and the real figure is 47,000, that is a 6% gap, inside the 10% tolerance.'
  };
  /* meta = a count defined by the platform (Meta or YouTube) · model = a Galleri5 score or estimate · everything else = a Galleri5 calculation on platform data */
  var SRC = { meta: ['views', 'legacy', 'reach', 'engagements', 'replies', 'followers', 'subs'], model: ['health', 'fit', 'cost', 'emv', 'roi', 'auth', 'proj', 'score', 'heat', 'aiq', 'stage', 'activef', 'audience', 'similar', 'token'] };
  var SRC_LABEL = { meta: 'Platform-defined count (Meta / YouTube)', model: 'Galleri5 score or estimate', calc: 'Galleri5 calculation' };
  Object.keys(M).forEach(function (k) {
    M[k].in = IN[k] || [];
    M[k].ex = EX[k] || '';
    M[k].src = SRC.meta.indexOf(k) > -1 ? 'meta' : SRC.model.indexOf(k) > -1 ? 'model' : 'calc';
    M[k].srcLabel = SRC_LABEL[M[k].src];
  });
  var byLabel = {};
  Object.keys(M).forEach(function (k) { M[k].labels.forEach(function (l) { byLabel[l] = k; }); });
  G.metricKey = function (text) {
    var k = byLabel[String(text || '').replace(/\s+/g, ' ').trim().toLowerCase()];
    /* Creator Discovery shows creator-profile ER, which Galleri5 defines on followers, not views */
    return k === 'er' && window.G5ctx && window.G5ctx.page === 'creators' ? 'erf' : k;
  };

  G.info = function (key) { return M[key] ? '<button type="button" class="info" data-info="' + key + '" aria-label="What is ' + G.esc(M[key].name) + '?">i</button>' : ''; };

  /* popover */
  var pop;
  function hide() { if (pop) { pop.remove(); pop = null; } }
  function show(btn) {
    hide(); var m = M[btn.dataset.info]; if (!m) return;
    var p = G.state.platform, note = m[p];
    pop = document.createElement('div'); pop.className = 'infopop'; pop.setAttribute('role', 'tooltip');
    pop.innerHTML = '<b class="h">' + G.esc(m.name) + '</b>' + G.esc(m.def) + '<span class="k">How it’s calculated</span>' + G.esc(m.calc) + (m.ex ? '<span class="k">Example</span>' + G.esc(m.ex) : '') + (note ? '<span class="k">On ' + G.platName(p) + '</span>' + G.esc(note) : '') + (m.note ? '<span class="k">Good to know</span>' + G.esc(m.note) : '') + '<span class="k">Source</span>' + G.esc(m.srcLabel);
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
