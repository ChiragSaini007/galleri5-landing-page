/* Metric glossary + (i) info popovers. Labels anywhere on the page that match a metric are decorated automatically. */
(function (G) {
  var M = G.metrics = {
    views: { name: 'Views', labels: ['views', 'avg views', 'expected views', 'views delivered', 'total views'], def: 'How many times your content was played or shown. One number for every format (Reels, posts, Stories, videos, Shorts).', calc: 'We add up the views on all your tracked posts in the dates you picked.', ig: 'Same as Instagram’s Views number when the account is connected to Galleri5. If it is not connected, it is our estimate.', yt: 'Same as YouTube’s view count. A view counts as soon as the video starts playing.' },
    legacy: { name: 'Impressions and Plays (retired)', labels: ['impressions', 'plays', 'play rate', 'avg. play rate'], def: 'Old names for how often content was seen or played. Instagram replaced both with Views in April 2025.', calc: 'Nothing to calculate. Wherever you see “Impressions” or “Plays” in an old report, read it as Views.', ig: 'Instagram no longer gives Impressions for newer posts, or Plays for any post.', yt: 'YouTube’s “Impressions” means how often a thumbnail was shown. That is different, and we don’t report it.' },
    engagements: { name: 'Engagements', labels: ['engagements'], def: 'Everything people do with your content: likes, comments, shares and saves.', calc: 'Likes + comments + shares + saves, for all tracked posts in the dates you picked. Boosted posts are included.', ig: 'Matches Instagram’s total interactions for connected accounts. For accounts that are not connected, we can only see likes and comments.', yt: 'Likes + comments + shares. For channels that are not connected, we can only see likes and comments.' },
    er: { name: 'Engagement rate (by views)', labels: ['engagement rate', 'eng. rate', 'er', 'eng. rate %', 'er %', 'min engagement rate'], def: 'Out of everyone who saw your content, how many reacted. A higher number means your content is landing.', calc: 'Engagements ÷ Views × 100.', ig: 'We use views, not followers, so Reels and photo posts can be compared fairly.', yt: 'We use views, so Shorts and long videos can be compared fairly.', note: 'In Creator Discovery, engagement rate is based on followers instead.' },
    erf: { name: 'Engagement rate (by followers)', labels: ['engagement rate (by followers)', 'avg. er', 'avg er'], def: 'How many of a creator’s followers react to their content.', calc: 'Engagements ÷ Followers × 100 for each post, then averaged.', note: 'Brand, Campaign and Competitor dashboards use views instead of followers.' },
    vr: { name: 'View rate', labels: ['view rate', 'avg. view rate'], def: 'How many views a post gets compared with the creator’s audience size.', calc: 'Views ÷ Followers × 100.' },
    rr: { name: 'Reach rate', labels: ['reach rate', 'avg. reach rate'], def: 'The share of a creator’s followers that a post reaches.', calc: 'Reach ÷ Followers × 100.' },
    replies: { name: 'Story replies', labels: ['story replies', 'replies'], def: 'How many people replied to a Story. Replies are how we count engagement on Stories.', calc: 'Text replies + quick-reaction replies on the Story.', ig: 'Stories disappear after 24 hours, so we check them twice a day. Instagram shows 0 replies for Stories from users in Europe and Japan.' },
    traffic: { name: 'Traffic', labels: ['traffic', 'visitors'], def: 'How many times people clicked a creator’s Galleri5 link. Visitors counts each person once.', calc: 'Traffic = all clicks on the link. Visitors = unique people who clicked.', note: 'Only works for links created in Galleri5. Instagram only reports link taps for Stories.' },
    reach: { name: 'Reach', labels: ['reach'], def: 'How many different people saw your content at least once. It is never higher than Views.', calc: 'We add up the reach of each tracked post.', ig: 'Instagram calls this an estimate, so treat it as close, not exact. It includes people reached through ads.', yt: 'Same as YouTube’s “unique viewers”. Only available for connected channels. We estimate it for the rest.' },
    sov: { name: 'Share of voice', labels: ['share of voice', 'sov', 'your sov', 'your share of voice'], def: 'How much of the attention in your market you are getting, compared with the competitors you track.', calc: 'Your views ÷ (your views + competitors’ views) × 100.', ig: 'Based on views of posts from each brand’s tracked handles and hashtags.', yt: 'Based on views of each brand’s tracked channels and keywords.' },
    sent: { name: 'Net sentiment', labels: ['net sentiment', 'sentiment'], def: 'Whether people feel more good or more bad about your brand.', calc: 'Positive % minus Negative %. Neutral comments are left out.', ig: 'Based on comments on tracked posts and captions that mention your brand.', yt: 'Based on comments on tracked videos, plus titles and descriptions that mention your brand.' },
    posi: { name: 'Positive sentiment', labels: ['positive sentiment', 'positive', 'positive %', 'positive mentions'], def: 'The share of comments and mentions that say good things about your brand.', calc: 'Positive mentions ÷ all mentions we could read × 100.' },
    nega: { name: 'Negative sentiment', labels: ['negative', 'negative %', 'negative mentions'], def: 'The share of comments and mentions that say bad things about your brand.', calc: 'Negative mentions ÷ all mentions we could read × 100.' },
    health: { name: 'Brand health score', labels: ['brand health /10', 'brand health score', 'health score', 'health'], def: 'One score out of 10 that tells you how your brand is doing right now. Higher is better.', calc: 'We combine three things: how people feel about you (sentiment), whether views are growing, and whether engagement is going up. The score always stays between 3 and 9.6.' },
    followers: { name: 'Followers gained', labels: ['followers gained', 'followers', 'follower count'], def: 'How many new followers you gained.', calc: 'Followers at the end − followers at the start.', ig: 'Instagram doesn’t share follower numbers for accounts with fewer than 100 followers.' },
    subs: { name: 'Subscribers gained', labels: ['subscribers gained', 'subscribers', 'subs'], def: 'How many new subscribers you gained.', calc: 'New subscribers − subscribers who left.', yt: 'YouTube rounds public subscriber counts and some channels hide them. Exact changes are only visible for connected channels.' },
    watch: { name: 'Watch time', labels: ['watch time', 'watch time (hrs)', 'watch hours'], def: 'How long people spent watching your videos, in hours.', calc: 'Total minutes watched ÷ 60.', yt: 'YouTube only. Only available for connected channels.' },
    avd: { name: 'Average view duration', labels: ['avg. view duration', 'avg view duration', 'average view duration'], def: 'How long a typical viewer watches your video before leaving.', calc: 'The average length of one viewing, in seconds. YouTube works this out.', yt: 'YouTube only. Only available for connected channels.' },
    posts: { name: 'Posts', labels: ['posts', 'posts/wk', 'posts / week', 'your posts / week', 'creators / posts', 'posts & videos'], def: 'How many posts or videos were published in the dates you picked.', calc: 'We count them. Per-week numbers divide by the number of weeks.' },
    campaigns: { name: 'Active campaigns', labels: ['active campaigns'], def: 'Campaigns that are running now on the platform you picked.', calc: 'We count campaigns marked Active.' },
    goal: { name: 'Delivery vs goal', labels: ['delivery vs goal', 'goal progress', 'pacing', 'of goal', 'delivered'], def: 'How close the campaign is to its views target.', calc: 'Views so far ÷ views goal × 100. Below 85% of plan means “Behind plan”.' },
    proj: { name: 'Projected views', labels: ['projected'], def: 'Where the campaign will end up if it keeps going at the same pace.', calc: 'Average views per day so far × total days of the campaign.' },
    spend: { name: 'Spend', labels: ['spend'], def: 'What you have paid creators so far.', calc: 'We add up the agreed fee for each delivered post. Ad spend is not included.' },
    cpv: { name: 'Cost per view', labels: ['cost per view', 'cpv', 'avg. cost per view'], def: 'What each view cost you.', calc: 'Creator spend ÷ views.' },
    fit: { name: 'Brand-fit score', labels: ['brand-fit', 'brand-fit score', 'fit', 'min brand-fit score', 'brand-fit score'], def: 'How well a creator suits your brand, from 0 to 100. Higher is a better match.', calc: 'We look at their niche, whether their audience matches yours, how real their audience is, and whether they are safe for your brand.' },
    cost: { name: 'Estimated cost per post', labels: ['cost', 'cost per post', 'est. cost', 'estimated cost', 'max cost per post'], def: 'What we expect one post to cost.', calc: 'We estimate from the creator’s audience size, engagement and usual rates.', note: 'This is an estimate, not a quote. The real fee is what you agree with the creator.' },
    brandm: { name: 'Brand mentions', labels: ['brand mentions'], def: 'Whether a creator has already talked about your brand or your rivals.', calc: 'We count posts and videos from the last 12 months that name or tag the brand.' },
    emv: { name: 'Earned value', labels: ['earned value', 'earned media value', 'est. media value', 'est. value'], def: 'What your views would have cost if you had paid for them as ads.', calc: 'Views × ₹0.22 (a typical value per view).' },
    roi: { name: 'Return', labels: ['return', 'return (×)', 'return (x)', 'return on spend'], def: 'How much value you got for each rupee spent.', calc: 'Earned value ÷ spend.' },
    auth: { name: 'Authenticity', labels: ['authenticity', 'min authenticity'], def: 'How real and active a creator’s audience looks, from 0 to 100. Higher is better.', calc: 'We check how followers grow, whether comments look genuine, and whether engagement fits the audience size.' },
    paid: { name: 'Paid share', labels: ['paid share', 'paid content share', 'paid'], def: 'The share of posts that are sponsored.', calc: 'Sponsored posts ÷ all posts × 100.', ig: 'Posts with Instagram’s “Paid partnership” label.', yt: 'Videos marked “includes paid promotion”.' },
    organic: { name: 'Organic share', labels: ['organic'], def: 'The share of posts that are not sponsored.', calc: '100% − paid share.' },
    clicks: { name: 'Link clicks', labels: ['link clicks', 'clicks'], def: 'How many times people clicked the links creators shared.', calc: 'We count clicks on the tracked links in the campaign.' },
    atc: { name: 'Add to cart', labels: ['add to cart'], def: 'How many visits from creator links ended with a product added to the cart.', calc: 'We count add-to-cart actions that came from tracked links.' },
    orders: { name: 'Orders', labels: ['orders'], def: 'How many purchases came from creator links.', calc: 'We count completed orders where the last click was a tracked link.' },
    cpo: { name: 'Cost per order', labels: ['cost per order'], def: 'What each order cost you in creator fees.', calc: 'Creator spend ÷ orders.' },
    mentions: { name: 'Mentions', labels: ['mentions', 'volume', 'conversation volume'], def: 'How many posts and videos talk about this topic.', calc: 'We count posts that use the topic’s keywords or hashtags.' },
    share: { name: 'Theme share', labels: ['share of conversation', 'theme share'], def: 'How big one theme is inside a topic.', calc: 'Mentions of the theme ÷ all mentions of the topic × 100.' },
    growth: { name: 'Growth', labels: ['growth', 'week-on-week growth'], def: 'How much something went up or down compared with the period just before.', calc: '(This period − last period) ÷ last period × 100.' },
    heat: { name: 'Best time to post', labels: ['best time to post'], def: 'The best days and times to post, based on when your posts got the most reactions.', calc: 'We compare engagement by day and by 2-hour slot (India time) on your recent posts. Darker means better.' },
    aiq: { name: 'AI-search description', labels: ['how ai assistants describe lumera', 'how ai assistants describe the brand'], def: 'What AI assistants such as ChatGPT, Gemini, Claude, Perplexity and Google AI Overviews say about your brand when someone asks.', calc: 'We ask each assistant the same questions about your brand and category, and save the answers.', note: 'Sample answers are shown in this demo.' },
    tiers: { name: 'Creator tiers', labels: ['creator tiers', 'creator size mix'], def: 'Creators grouped by how big their audience is.', calc: 'Nano: under 10K. Micro: 10K–100K. Mid: 100K–1M. Macro: over 1M. (Followers on Instagram, subscribers on YouTube.)' },
    cadence: { name: 'Posting cadence', labels: ['posting cadence'], def: 'How often a brand posts.', calc: 'Posts in the range ÷ number of weeks.' },
    stage: { name: 'Lifecycle stage', labels: ['stage', 'lifecycle', 'lifecycle stage', 'lifecycle mix'], def: 'Where a trend is in its life. It tells you whether to join, ride it, or skip it.', calc: 'Accelerating: growing fast. Emerging: new and starting to grow. Peak: busy and steady. Decelerating: slowing down. Dormant: almost no activity.' },
    score: { name: 'Opportunity score', labels: ['score', 'opportunity score'], def: 'How good a trend is to jump on right now, from 0 to 100. Higher is better.', calc: 'We look at its stage, how fast it is growing, how well posts perform, and how crowded it already is. Early and uncrowded scores highest.' },
    wow: { name: 'Week-on-week change', labels: ['wow'], def: 'How much post volume changed compared with last week.', calc: '(Posts this week − posts last week) ÷ posts last week × 100. “NEW” means it did not exist last week.' },
    tview: { name: 'Trends in view', labels: ['trends in view'], def: 'How many trends match the filters you picked.', calc: 'We count trends after your stage and type filters.' },
    emacc: { name: 'Emerging + accelerating', labels: ['emerging + accelerating'], def: 'Trends that are new or growing fast. These are the best ones to join.', calc: 'We count trends in the Emerging or Accelerating stage.' },
    tposts: { name: 'Posts in range', labels: ['posts in range'], def: 'How many posts belong to the trends you are looking at.', calc: 'We add up the posts across those trends.' },
    tpart: { name: 'Creator participations', labels: ['creator participations'], def: 'How many times creators took part in trends. A creator in 3 trends counts 3 times.', calc: 'We add up the creators in each trend.' },
    tcreators: { name: 'Creators', labels: ['creators'], def: 'How many different creators posted in the trend.', calc: 'We count each creator once, however many times they posted.' },
    tengr: { name: 'Engagement in range', labels: ['engagement in range', 'total eng.', 'total engagement'], def: 'All the likes, comments and shares on posts in these trends.', calc: 'Likes + comments + shares across trend posts.' },
    tavg: { name: 'Average engagement per post', labels: ['avg. engagement / post', 'avg. eng.', 'avg engagement / post'], def: 'How well a typical post in the trend performs.', calc: 'Total engagement ÷ number of posts.' },
    feat: { name: 'Featured creators', labels: ['featured creators'], def: 'Creators whose posts show up in these trends.', calc: 'We count the different creators.' },
    featp: { name: 'Featured posts', labels: ['featured posts'], def: 'Posts we picked to show you what the trend looks like.', calc: 'We count the posts shown in the top creators and gallery sections.' },
    avgf: { name: 'Average audience size', labels: ['avg. followers', 'avg. subscribers'], def: 'How big the audience of a typical featured creator is.', calc: 'Average followers (Instagram) or subscribers (YouTube) of featured creators.' },
    multi: { name: 'Active in 2+ trends', labels: ['active in 2+ trends'], def: 'Creators who are in more than one trend. Good picks for long-term partnerships.', calc: 'We count creators with posts in two or more trends.' },
    tpresent: { name: 'Trends present in', labels: ['trends present in'], def: 'In how many trends your brand has been mentioned.', calc: 'We count trends with at least one mention of your brand.' },
    tmention: { name: 'Brand mentions in trends', labels: ['brand mentions in trends'], def: 'How many trend posts mention your brand.', calc: 'We count trend posts that name, tag or show your brand.' },
    rankm: { name: 'Rank by mentions', labels: ['rank by mentions', 'your rank'], def: 'Where your brand stands among all brands mentioned in the category’s trends.', calc: 'Brands are sorted by how many mentions they have. Rank 1 has the most.' },
    smention: { name: 'Share of mentions', labels: ['share of mentions'], def: 'Your slice of all brand mentions in the category’s trends.', calc: 'Your mentions ÷ all brand mentions × 100.' },
    detected: { name: 'Brands detected', labels: ['brands detected'], def: 'How many different brands show up in trend posts.', calc: 'We count the unique brands.' },
    mostm: { name: 'Most mentioned', labels: ['most mentioned'], def: 'The brand mentioned most in trend posts.', calc: 'The brand with the biggest share of mentions.' },
    totm: { name: 'Total mentions', labels: ['total mentions'], def: 'All brand mentions found in trend posts.', calc: 'We add up mentions across all trends in the category.' },
    thooks: { name: 'Top hooks', labels: ['top hooks'], def: 'The openings creators use most to grab attention in these trends.', calc: 'We look at the first seconds or first line of trend posts and count how often each hook appears.' },
    tconcepts: { name: 'Top concepts', labels: ['top concepts'], def: 'The ideas and angles creators build their content around.', calc: 'We count how often each concept appears across trend posts.' },
    tformats: { name: 'Formats', labels: ['formats'], def: 'The types of content used in trend posts.', calc: 'The share of trend posts in each format. Instagram: Reel, Carousel, Static, Story. YouTube: Shorts, Long video, Live.' },
    orgpaid: { name: 'Organic vs paid', labels: ['organic vs paid'], def: 'How much trend content is sponsored and how much is not.', calc: 'The share of posts with a paid label or clear sponsorship, across all the posts.' },
    topopp: { name: 'Top opportunities', labels: ['top opportunities'], def: 'The trends worth acting on first.', calc: 'Trends ranked by opportunity score. Slowing and inactive trends are left out.' },
    fastest: { name: 'Fastest growing trends', labels: ['fastest growing trends'], def: 'Trends whose posts grew the most since last week.', calc: 'Trends sorted by week-on-week growth. Trends that are not growing are left out.' },
    newtr: { name: 'New trends', labels: ['new trends'], def: 'Trends we spotted for the first time this period.', calc: 'Trends that had no posts in the previous period.' },
    movedup: { name: 'Moved into accelerating', labels: ['moved into accelerating'], def: 'Trends that just started growing fast.', calc: 'Trends that were in an earlier stage last period and are Accelerating now.' },
    engain: { name: 'Biggest engagement gains', labels: ['biggest engagement gains'], def: 'Trends that gained the most likes, comments and shares compared with last period.', calc: 'Engagement now − engagement last period.' },
    missing: { name: 'Live trends you’re missing from', labels: ['live trends you’re missing from', 'live trends you’re missing from'], def: 'Rising trends where your brand has not been mentioned yet. These are chances to join in.', calc: 'Trends that are Emerging, Accelerating or Peak and have zero mentions of your brand, best first.' },
    showup: { name: 'Where you show up', labels: ['where you show up'], def: 'Which trends your brand mentions come from.', calc: 'Your mentions in a trend ÷ your total mentions.' },
    where: { name: 'Where they are', labels: ['where they are'], def: 'Which states the featured creators are in.', calc: 'Of creators with a known location, the share in each state.' },
    benchmark: { name: 'Benchmark', labels: ['benchmark'], def: 'Every brand you track, side by side for the same dates.', calc: 'We show views, engagement rate, how often they post, sentiment and share of voice for each brand.' },
    activef: { name: 'Active follower %', labels: ['active follower %', 'active followers'], def: 'How many of a creator’s followers use the platform on a normal day.', calc: 'Followers active on a typical day ÷ total followers × 100.' },
    genres: { name: 'Genres and interests', labels: ['genres', 'interests', 'genre', 'creator genres'], def: 'What a creator mostly posts about. Genres are the big categories and interests are the smaller topics inside them.', calc: 'We take the creator’s five most common genres and five most common interests.' },
    audience: { name: 'Audience gender, age and location', labels: ['audience gender', 'audience age', 'audience location', 'audience'], def: 'Who follows the creator: gender, age and where they live.', calc: 'The percentage of followers in each group.', ig: 'From Instagram for connected creators. For everyone else it is our estimate. Instagram only shares it for accounts with 100+ followers, and it can be up to 48 hours behind.', yt: 'YouTube only shares this with the channel owner, so it is exact for connected channels and our estimate for others.' },
    similar: { name: 'Similar accounts', labels: ['similar accounts', 'similar creators'], def: 'Other creators like the one you are viewing.', calc: 'We match on category, genre, interests and audience.' },
    avgpost: { name: 'Average views per post', labels: ['avg. views / post', 'avg. views per post'], def: 'How many views one of your posts usually gets.', calc: 'Total views on your posts ÷ number of posts.' },
    sharesk: { name: 'Shares per 1,000 views', labels: ['shares per 1k views'], def: 'How often people share your content for every 1,000 views. Sharing is a sign it is going viral.', calc: 'Shares ÷ views × 1,000.' },
    replyrate: { name: 'Reply rate', labels: ['reply rate'], def: 'The share of comments on your posts that your team replied to.', calc: 'Comments you replied to ÷ all comments × 100.' },
    crmention: { name: 'Creators mentioning you', labels: ['creators mentioning you'], def: 'Creators who have talked about your brand, tagged you, or used your hashtags.', calc: 'We count each creator once if they have at least one matching post.' },
    viewsdriven: { name: 'Views driven by creators', labels: ['views driven'], def: 'Views that came from creator posts about your brand.', calc: 'We add up the views on creator posts that mention you.' },
    pvisits: { name: 'Profile visits', labels: ['profile visits'], def: 'How many people opened your profile after seeing your content.', calc: 'We estimate it from your views and engagement.' },
    sessions: { name: 'Estimated site sessions', labels: ['est. site sessions', 'estimated site sessions'], def: 'Visits to your website that probably came from your social content.', calc: 'Link clicks × the usual share of clicks that become a visit.', note: 'This is an estimate. Connect Google Analytics to see real visits.' },
    searchlift: { name: 'Branded search lift', labels: ['branded search lift', 'search interest lift'], def: 'How much more people searched for your brand than in the period before.', calc: 'We estimate it from the change in your views and engagement.', note: 'This is an estimate, not a Google Trends number.' },
    bench: { name: 'Category median', labels: ['category median'], def: 'The usual number for brands like yours on the same platform, so you can tell if your number is good.', calc: 'A Galleri5 estimate from the brands we track in your category.' },
    comments: { name: 'Comments analysed', labels: ['comments analysed'], def: 'How many comments on your posts we read to work out sentiment and themes.', calc: 'We count the comments on your posts in the dates you picked.' },
    token: { name: 'Connected vs estimated creators', labels: ['connected accounts', 'token-authorized'], def: 'Creators can connect their Instagram or YouTube to Galleri5. Connected creators’ numbers come straight from the platform. For everyone else, we estimate the numbers we can’t see.', calc: 'We compare each creator’s public numbers with similar connected creators. Our testing shows the estimate is within 10% of the real number more than 95% of the time.', ig: 'Views, reach and audience data need a connected account. Otherwise we estimate them.', yt: 'Views, likes, comments and subscribers are public. Shares, watch time, unique viewers and audience data need a connected channel. Otherwise we estimate them.', note: 'A connection can drop, for example after a password change. The creator may need to reconnect.' }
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
    views: 'You post 3 Reels that get 40,000, 25,000 and 15,000 views. Views = 80,000. Boosted views are already included.',
    legacy: 'An old report says “Impressions: 50,000”. Today that is simply Views. Don’t add it to a new Views number.',
    engagements: 'One post has 1,200 likes, 90 comments, 40 shares and 70 saves. That is 1,400 engagements.',
    er: '1,390 engagements ÷ 80,000 views = 1.74%. If last period was 1.50%, the card shows +0.24 points.',
    erf: 'A post gets 1,390 engagements and the creator has 50,000 followers. 1,390 ÷ 50,000 = 2.78%.',
    vr: '90,000 views and 50,000 followers = 180%. Above 100% means the post reached people beyond their followers.',
    rr: 'A post reaches 35,000 people and the creator has 50,000 followers. 35,000 ÷ 50,000 = 70%.',
    replies: 'A Story gets 18 text replies and 12 quick reactions. Replies = 30.',
    traffic: 'A link is clicked 1,200 times by 900 different people. Traffic = 1,200, Visitors = 900.',
    reach: 'Post A reaches 30,000 people and Post B reaches 20,000. Reach = 50,000. If 5,000 saw both, they are counted twice, so about 45,000 different people.',
    sov: 'You get 600,000 views and two rivals get 900,000 and 500,000. 600,000 ÷ 2,000,000 = 30%.',
    sent: 'Out of 1,000 comments, 62% are positive and 14% are negative. 62 − 14 = +48.',
    posi: '620 of 1,000 mentions are positive. That is 62%.',
    nega: '140 of 1,000 mentions are negative. That is 14%.',
    health: 'Most people feel good about you (+72), views grew 18% and engagement went up. The score might be around 7.6.',
    followers: 'You had 120,000 followers on 1 October and 123,400 on 31 October. Gained = 3,400.',
    subs: 'You gained 2,100 and lost 300. Net = 1,800.',
    watch: 'Your videos were watched for 90,000 minutes. 90,000 ÷ 60 = 1,500 hours.',
    avd: 'YouTube says the average viewing lasted 42 seconds.',
    posts: 'You publish 12 posts over 4 weeks. Posts = 12, or 3 per week.',
    campaigns: 'You have 9 campaigns and 4 are active on Instagram. Active campaigns = 4.',
    goal: 'Goal is 2,000,000 views and you have 1,300,000. That is 65%. If you should be at 80% by now, it shows “Behind plan”.',
    proj: '500,000 views in 10 days is 50,000 a day. For a 30-day campaign: 1,500,000.',
    spend: 'Three posts at ₹40,000, ₹25,000 and ₹15,000. Spend = ₹80,000.',
    cpv: '₹80,000 ÷ 1,600,000 views = ₹0.05 per view.',
    fit: 'A beauty creator with an audience like yours scores 84. A gaming creator for the same brand might score 41.',
    cost: 'A creator with 200,000 followers might be about ₹45,000 a post.',
    brandm: 'A creator posted 7 videos about your brand and 3 about a rival. Your mentions = 7.',
    emv: '1,600,000 views × ₹0.22 = ₹352,000.',
    roi: '₹352,000 of value from ₹80,000 spent = 4.4×. Each rupee earned about ₹4.40.',
    auth: 'Steady growth and varied comments might score 88. A sudden follower jump with copy-paste emoji comments might score 45.',
    paid: '4 of a creator’s 20 posts are sponsored. That is 20%.',
    organic: 'If paid share is 20%, organic is 80%.',
    clicks: 'Creator links are clicked 3,500 times. Link clicks = 3,500.',
    atc: '420 visits added a product to the cart.',
    orders: '96 people bought after clicking a creator’s link. Orders = 96.',
    cpo: '₹80,000 ÷ 96 orders = ₹833 per order.',
    mentions: '1,850 posts matched the topic in the dates you picked. Mentions = 1,850.',
    share: 'A topic has 5,000 mentions and 1,250 are about “price”. 1,250 ÷ 5,000 = 25%.',
    growth: '4,000 mentions last period and 5,000 now. That is +25%.',
    heat: 'Friday 6–8 pm earns 1.8× your average, so it shows darkest. Monday 2–4 am earns 0.2×, so it shows lightest.',
    aiq: 'We ask “What are the best budget skincare brands in India?” and show how each assistant mentions you.',
    tiers: '8,000 followers is Nano. 45,000 is Micro. 600,000 is Mid. 2,500,000 is Macro.',
    cadence: '18 posts in 6 weeks = 3 posts a week.',
    stage: 'A sound went from 200 posts to 450 in a week (+125%). That is Accelerating. One that fell from 800 to 300 is Decelerating.',
    score: 'A fast-growing trend with few creators yet might score 86. A crowded trend that has stopped growing might score 38.',
    wow: '200 posts last week and 450 this week. That is +125%.',
    tview: 'A category has 40 trends. After filtering to Emerging and Accelerating, 12 match.',
    emacc: 'Of 12 trends, 5 are Emerging and 4 are Accelerating. Total = 9.',
    tposts: 'The 12 trends add up to 6,800 posts.',
    tpart: 'Creator X is in 3 trends and Creator Y in 1. Participations = 4, from 2 creators.',
    tcreators: '5 creators posted 14 times between them. Creators = 5.',
    tengr: '120,000 likes + 9,000 comments + 6,000 shares = 135,000.',
    tavg: '135,000 engagement ÷ 450 posts = 300 per post.',
    feat: '38 different creators appear in the trend posts.',
    featp: '24 example posts are shown.',
    avgf: 'Four creators with 20,000, 50,000, 80,000 and 150,000 followers. Average = 75,000.',
    multi: 'Of 38 creators, 9 posted in two or more trends.',
    tpresent: 'Your brand appears in 6 of the 12 trends in the category.',
    tmention: '85 trend posts mention your brand.',
    rankm: 'Brand A has 210 mentions, you have 85, Brand C has 60. You are rank 2.',
    smention: '85 of 500 mentions. 85 ÷ 500 = 17%.',
    detected: 'Trend posts mention 31 different brands.',
    mostm: 'Brand A has 210 of 500 mentions (42%), the most.',
    totm: 'Brand A 210 + you 85 + Brand C 60 + others 145 = 500.',
    thooks: '9 of 20 sampled posts open with a question. That is 45%.',
    tconcepts: '6 of 20 sampled posts use “before and after”. That is 30%.',
    tformats: 'Of 200 Instagram trend posts, 120 are Reels. That is 60%.',
    orgpaid: 'Trend A: 100 posts, 10% paid. Trend B: 300 posts, 30% paid. Overall 25% paid, 75% organic.',
    topopp: 'Scores of 86, 72, 55 and 38. The 38 is slowing down, so the list shows 86, 72 and 55.',
    fastest: 'Trend A +125%, Trend B +40%, Trend C −10%. The list shows A, then B.',
    newtr: 'A sound had 0 posts last period and 35 now. It is a new trend.',
    movedup: 'A trend was Emerging last period and is Accelerating now.',
    engain: '40,000 last period and 70,000 now. Gain = +30,000.',
    missing: 'A trend is Accelerating and has 0 mentions of your brand, so it is listed. A trend where you already have 12 mentions is not.',
    showup: 'You have 85 mentions: 51 in Trend A (60%) and 34 in Trend B (40%).',
    where: '30 creators have a known location and 12 are in Maharashtra. That is 40%.',
    benchmark: 'You: 600,000 views, 1.7% engagement, 3 posts a week, +48 sentiment, 30% share of voice. Rivals are shown next to you.',
    activef: '36,000 of 50,000 followers are active on a typical day. That is 72%.',
    genres: 'A creator posts mostly Beauty, Lifestyle, Fashion, Travel and Food. Those are their top genres.',
    audience: '70% women, 30% men. 55% are aged 18–24. 22% live in Mumbai.',
    similar: 'You open a skincare creator with mostly women aged 18–24. We list others who match.',
    avgpost: '80,000 views from 3 posts = about 26,700 per post.',
    sharesk: '90 shares on 40,000 views = 2.25 shares per 1,000 views.',
    replyrate: 'You replied to 380 of 500 comments. That is 76%.',
    crmention: '14 different creators posted about you this month.',
    viewsdriven: 'Six creator posts about you got 220,000 views in total.',
    pvisits: 'This is an estimate until you connect your platform insights.',
    sessions: '3,500 link clicks might mean about 2,900 visits.',
    searchlift: 'If your views and engagement rose, branded search likely rose too, for example +12%.',
    bench: 'The usual engagement rate in your category is 3.4%. If yours is 4.25%, you are above average.',
    comments: '1,240 comments on your posts were read.',
    token: 'Creator A connected, so their reach is exact. Creator B did not, so we estimate it at 50,000. If the real number is 47,000, we were off by 6%.'
  };
  /* meta = a count defined by the platform (Meta or YouTube) · model = a Galleri5 score or estimate · everything else = a Galleri5 calculation on platform data */
  var SRC = { meta: ['views', 'legacy', 'reach', 'engagements', 'replies', 'followers', 'subs'], model: ['health', 'fit', 'cost', 'emv', 'roi', 'auth', 'proj', 'score', 'heat', 'aiq', 'stage', 'activef', 'audience', 'similar', 'token'] };
  var SRC_LABEL = { meta: 'Straight from Instagram or YouTube', model: 'A Galleri5 score (an estimate)', calc: 'Worked out by Galleri5 from your data' };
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
    pop.innerHTML = '<b class="h">' + G.esc(m.name) + '</b>' + G.esc(m.def) + '<span class="k">How we work it out</span>' + G.esc(m.calc) + (m.ex ? '<span class="k">Example</span>' + G.esc(m.ex) : '') + (note ? '<span class="k">On ' + G.platName(p) + '</span>' + G.esc(note) : '') + (m.note ? '<span class="k">Good to know</span>' + G.esc(m.note) : '') + '<span class="k">Where it comes from</span>' + G.esc(m.srcLabel);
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
