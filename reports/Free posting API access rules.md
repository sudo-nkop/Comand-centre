# Post twice daily for $0, review-free

**You can post about twice a day to your own Instagram, LinkedIn profile and YouTube channel for free, and none of the three requires an app review, business verification or an audit to do it.** The quickest setup is Buffer's free plan for Instagram and LinkedIn, plus YouTube Studio for YouTube. If you would rather not use a third party, each network's own scheduler also covers the volume. Building your own scheduler is possible without a review too, but it adds upkeep and needs one live test per network first. The "you must get verified" advice about Instagram mostly applies to apps that post for other people. This report reflects published rules as of 21 December 2026. **Nothing here was tested live, and most of the evidence comes from search extracts rather than pages opened in full.**

**How to read the sources:** links to GitHub and to Cloudflare's documentation were read directly. Every other link, including all Meta, LinkedIn, Google, Buffer, Publer and Metricool pages, rests on search-engine extracts of that page. Check exact numbers in a browser before relying on them.

## None of the three networks reviews own-account posting

With a hosted scheduler or a network's own tool, you just log in and create no developer app. Reviews only come up if you build your own tool, and even then your own accounts are exempt.

| Network | Review needed to post to your own account? | What you do need to build your own tool |
|---|---|---|
| Instagram | **No.** The default "Standard Access" covers accounts you own or manage. App Review and Business Verification are for accounts you don't ([Meta](https://developers.facebook.com/documentation/instagram-platform/overview.md)) | A free Business or Creator account, and a developer sign-up with phone and email codes ([Meta](https://developers.facebook.com/documentation/development/register.md)) |
| LinkedIn profile | **No.** Permission to post as yourself is open to all developers ([LinkedIn](https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access)) | A LinkedIn Page attached to the app. An empty one you create is reported to work ([developer report](https://github.com/Nuprostochuvak/linkedin-mcp)) |
| YouTube | **No, since 2 November 2026.** Google reversed the rule that locked uploads from unaudited apps to private ([Google](https://developers.google.com/youtube/v3/revision_history)) | A free Google Cloud project and a one-time sign-in |

Three things are easy to mistake for a review. Meta's phone and email codes only confirm your developer account, and the Instagram blue tick is irrelevant. LinkedIn's "app verification" is a link that the Page's admin approves ([LinkedIn](https://www.linkedin.com/help/linkedin/answer/a1665329)), so you can approve your own. YouTube asks for phone verification for videos over 15 minutes and custom thumbnails ([YouTube Help](https://support.google.com/youtube/answer/9722880?hl=en)).

A LinkedIn **company Page** is different. Posting to one through the API needs an application, and access is limited to registered organizations ([LinkedIn](https://learn.microsoft.com/en-us/linkedin/marketing/community-management-app-review?view=li-lms-2026-06)). Use LinkedIn's own scheduler for that.

## Route A: Buffer plus YouTube Studio works today

**This is the recommended route.** Two posts a day is about 60 a month per network, or 180 in total. Buffer Free allows 3 channels with **10 posts waiting per channel**, and slots free up as posts go out ([Buffer](https://support.buffer.com/articles/how-many-posts-can-i-schedule-in-advance-Kmy2IEecqm)). At two a day, that means a top-up every five days.

Keep YouTube out of Buffer. Buffer takes Shorts only, and its own pages disagree on the free limit: [one says 1 per day](https://support.buffer.com/articles/daily-posting-limits-kJ0JtpsdvD), [another says 2](https://support.buffer.com/articles/using-youtube-shorts-with-buffer-Jl8iR6jIck). YouTube Studio accepts Shorts and long videos, and uploads up to 15 at a time ([YouTube Help](https://support.google.com/youtube/answer/57407?hl=en-GB)).

| Network | Set up once | Then repeat |
|---|---|---|
| Instagram | Switch to a Creator or Business account, because Buffer does not auto-publish to personal ones ([Buffer](https://buffer.com/pricing)). Connect it to Buffer Free | Load 10 posts every 5 days |
| LinkedIn | Connect your personal profile to the same Buffer account | Load 10 posts every 5 days |
| YouTube | Verify your phone number if you need videos over 15 minutes | Upload 14 videos a week in YouTube Studio and give each a [publish date and time](https://support.google.com/youtube/answer/1270709?hl=en) |

Send one photo and one video through Buffer to each network before filling the queue. This research did not confirm Buffer's video size limits for Instagram or LinkedIn.

**The no-third-party fallback is the built-in schedulers.** They look further ahead than Buffer's five days, but you enter each post separately on each network. Instagram's app schedules up to 30 days ahead ([Meta](https://www.meta.com/help/subscriptions/1931535524918664/)) and reportedly allows 25 scheduled posts a day ([third-party guide](https://postey.ai/blog/can-you-schedule-instagram-posts-natively)). LinkedIn schedules personal posts from 10 minutes to 3 months ahead ([LinkedIn](https://www.linkedin.com/help/linkedin/answer/a1347212)). If you prefer one long monthly session to frequent top-ups, choose this instead of Buffer.

The other free plans are weaker or less certain:

| Free plan | Fits two a day on all three? | Why |
|---|---|---|
| Publer | Possibly, in one tool | 3 accounts with 10 waiting posts each ([Publer](https://publer.com/help/en/article/what-is-included-in-publer-free-dliovh/), [third party](https://postplanify.com/publer-pricing)). YouTube on the current free plan and the video size limit are not confirmed |
| Metricool | No | 20 posts per calendar month in total, and no LinkedIn ([pricing](https://metricool.com/en/pricing/), [plan differences](https://help.metricool.com/main-differences-between-free-and-paid-plans-bl0v9.md)) |
| Mixpost Lite | No | The free edition supports none of the three networks ([Mixpost](https://github.com/inovector/mixpost/blob/main/README.md)) |

Publer is worth a ten-minute trial if one dashboard matters to you. If a free account accepts your YouTube videos, it beats the Buffer and Studio pairing on convenience.

## Route B: building your own is allowed but needs upkeep

Choose this only if you want a custom dashboard. Published limits are not the obstacle: Meta's pages say [50](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/media_publish) or [100 Instagram posts a day](https://developers.facebook.com/documentation/instagram-platform/content-publishing), LinkedIn lists [150 requests a day](https://learn.microsoft.com/en-us/linkedin/consumer/integrations/self-serve/share-on-linkedin), and YouTube allows [100 uploads a day](https://developers.google.com/youtube/data/guides/quota_and_compliance_audits). The work lies in setup, expiring logins and file handling.

### Instagram: set the app to Live, then check while logged out

Switch to a Creator or Business account and register as a Meta developer. Create an app using "Instagram API with Instagram Login", which needs no Facebook Page, then generate an access token (a long password for your tool) in the dashboard. Add a privacy policy link, a data deletion link and an icon, and switch the app to Live. Do not request Advanced Access, because that is what triggers a review.

**Going Live matters because posts can look successful yet be invisible to the public.** One club's posts were visible only to the app's owner until it went Live, which needed no App Review ([developer report](https://github.com/cobrasmashbc/Cobrasmash/issues/39)). Another developer concluded that some app types are unaffected ([contrary report](https://github.com/NBDPRO/nobigdealwithjoedeal.com/pull/2162)), so open your first post in a logged-out browser. The token lasts 60 days and a script can renew it, but it cannot be renewed once it expires ([Meta](https://developers.facebook.com/docs/instagram-platform/reference/refresh_access_token/)). Images must be JPEG, and files must sit at a public web address when you publish ([Meta](https://developers.facebook.com/documentation/instagram-platform/content-publishing)).

### LinkedIn: expect to log in again every 60 days

Create an empty LinkedIn Page, create an app attached to it, and approve the app's verification link as the Page's admin. Add the products "Share on LinkedIn" and "Sign In with LinkedIn using OpenID Connect", then sign in once and store the token. **Tokens last 60 days, and automatic renewal is limited to selected partners** ([LinkedIn](https://learn.microsoft.com/en-us/linkedin/shared/authentication/programmatic-refresh-tokens)), so set a reminder about ten days before expiry. Test a video as well as text, since no clean live test of video on this type of app was found.

### YouTube: do not leave the app in "Testing"

Create a Google Cloud project, turn on the YouTube Data API and set up the sign-in screen. **In "Testing" status, logins expire after 7 days.** Use "Personal" mode if Google offers it for YouTube. Otherwise press "Publish app" and click through the unverified-app warning ([Google](https://support.google.com/cloud/answer/15549945?hl=en)). Google says verification can be skipped when fewer than 100 people you know use the app ([Google](https://support.google.com/cloud/answer/13464323)). Upload one throwaway video set to public and view it while logged out. That test matters because [a YouTube Help page](https://support.google.com/youtube/answer/7300965?hl=en) still describes the private lock.

### Hosting: the free tiers fit, with one payment question open

On paper, Cloudflare can hold the queue and files while GitHub Actions does the large uploads. This combination was not tested. Cloudflare's file storage, R2, includes 10 GB free a month ([Cloudflare](https://developers.cloudflare.com/r2/pricing/)), so delete files after posting. **Whether R2 requires a payment card on file even for free use was not confirmed.** If it does and you don't want to add one, you will need another public file host. GitHub's scheduled jobs can run late or be dropped at busy times ([GitHub](https://github.com/github/docs/blob/main/data/reusables/actions/schedule-delay.md)), and in a public repository they switch off after 60 days without activity ([GitHub](https://github.com/github/docs/blob/main/content/actions/reference/workflows-and-actions/events-that-trigger-workflows.md)).

Self-hosting Postiz, a free open-source scheduler, is not a shortcut. You still create your own app on every network ([Postiz](https://github.com/gitroomhq/postiz-app/blob/main/README.md)), and its LinkedIn connection demands an extra advertising product even for personal posts ([Postiz docs](https://github.com/gitroomhq/postiz-docs/blob/main/self-host/providers/linkedin.mdx)).

## Five open points that a quick check would settle

| Not settled | Affects | How to settle it |
|---|---|---|
| Whether YouTube uploads from an unaudited app really stay public. Google's change log says yes, but no first-hand test was found | Route B | One public test upload, viewed while logged out |
| Whether an Instagram Login app must be Live for posts to be public | Route B | One test post, viewed while logged out |
| Whether LinkedIn's app verification step is mandatory for personal posting | Route B | Do it anyway, since you approve it yourself |
| Whether R2 needs a payment card | Route B | Try enabling it and stop if it asks for one |
| Whether Publer Free includes YouTube, and at what file size | Route A alternative | Connect a channel and schedule one real video |

None of these affects the recommended setup. Its main risks are Buffer rejecting a large video, which your first test posts will show, or changing its free limits. In either case, switch to the built-in schedulers.

## Conclusion

Permission is no longer the hard part of posting to your own accounts. What separates the routes is recurring effort: a short queue top-up every five days with Buffer, or token renewals, file clean-up and failed-post checks with your own tool. Building only pays off if you want something the free tools can't do.

If you reach that point, try a middle path first. Buffer's free plan reportedly includes access to its API ([Buffer](https://support.buffer.com/articles/using-buffers-api-GtIYIQilz5)), so a custom dashboard could send Instagram and LinkedIn posts through Buffer without a Meta or LinkedIn developer app of your own. That is also untested, but it would avoid most of Route B's upkeep.
