# Instagram: publishing to your own account through the official API (state as of 21 December 2026)

**How this was sourced.** developers.facebook.com could not be opened from this session (host blocked by network settings). Every "Official" finding below comes from search-tool extracts of Meta's pages, not a direct read; exact wording should be spot-checked. Stack Overflow and Reddit were also unavailable. GitHub pages and repos were read directly. Labels: **[Official]** = Meta docs via search extract; **[Dev report]** = developer or vendor claim; **[Older]** = predates 2025.

## Is App Review or Business Verification needed to post to your own account?

### Takeaway
No, on both counts. Standard Access (automatic, free) covers Instagram professional accounts you own or manage. App Review and Business Verification attach to Advanced Access, which is for accounts you do not own or manage.

### Cited Findings
- [Official] Standard Access is the default. If the app only serves your own Instagram professional account, or one you manage, Standard Access is all it needs — [Instagram Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview.md)
- [Official] Advanced Access is for professional accounts you don't own or manage, and it requires App Review and Business Verification — [Instagram Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview.md); [App Review for Instagram API](https://developers.facebook.com/documentation/instagram-platform/app-review)
- [Official] If you build an app to access only data and assets you own, you don't need to submit it for App Review or publish it; some products (e.g. webhooks) still require publishing — [Publish](https://developers.facebook.com/documentation/development/release)
- [Official] An app for a business you own or manage does not have to be connected to a business. Only "Tech Provider" apps (serving other businesses) must be connected to a verified business before publishing — [Create a Meta app for the Instagram API](https://developers.facebook.com/documentation/instagram-platform/create-an-instagram-app); [Customize the Instagram use case](https://developers.facebook.com/documentation/development/create-an-app/instagram-use-case)
- [Official, 9 Oct 2026] Meta is retiring "Access Verification" for Tech Providers; Business Verification stays for apps accessing other businesses' data. Not relevant to a single-owner app — [Meta blog](https://developers.facebook.com/blog/post/2026/10/09/retiring-access-verification-for-tech-provider-apps/)
- [Official] Some features need Advanced Access even on your own accounts, e.g. comments and live_comments webhooks. Publishing was not listed among them — [Instagram webhooks setup](https://developers.facebook.com/documentation/instagram-platform/webhooks/setup)
- [Dev report, live clone read 21 Dec 2026] Postiz docs: without approved advanced permissions, "only roles you've added can publish", i.e. your own/tester accounts work without review — [postiz-docs instagram.mdx](https://github.com/gitroomhq/postiz-docs/blob/main/self-host/providers/instagram.mdx)
- [Dev report, 9 Oct 2026] A club that auto-posts to its own Facebook Page and Instagram: "No App Review was needed - posting to the club's own Page with a Page token works under Standard Access" — [Cobrasmash issue #39](https://github.com/cobrasmashbc/Cobrasmash/issues/39)
- [Dev report] Two self-hosted posters updated in Dec 2026 document the same no-review route — [social-auto-poster](https://github.com/suprith-hub/social-auto-poster); [old-money-mood-poster](https://github.com/ZakyanGrish/old-money-mood-poster)

### Inferences
- The "you need verification" advice mostly comes from guides for SaaS products serving other people's accounts.
- "Verification" gets used for four different things: App Review, Business Verification, developer-account phone/email confirmation (needed), and the blue tick (irrelevant to the API).

### Gaps
- Official pages were not read directly, so quotes should be checked.

## Development mode or Live mode? Are dev-mode posts public?

### Takeaway
Plan to switch the app to Live ("Publish" in the dashboard) before relying on it. The API reports success in Development mode, but Meta's docs and several developers say the content is visible only to people with a role on the app. Going Live is not the same as App Review: at least one developer went Live with Standard Access and no review, and the hidden posts then became public.

### Cited Findings
- [Official] Data generated in Development mode, such as test posts, can only be seen by role users, and becomes visible to non-role users once the app is switched to Live — [App Modes](https://developers.facebook.com/documentation/development/build-and-test/app-modes)
- [Official] The same docs say Business-type apps "do not have app modes and rely exclusively on access levels" — [App Modes](https://developers.facebook.com/documentation/development/build-and-test/app-modes)
- [Dev report, conflicts with the line above in practice] Cobrasmash: posts to Facebook and Instagram from 28 Sep 2026 returned success but only the app owner could see them. After moving to Live on 9 Oct 2026 they were visible signed out, including the earlier ones. "Going Live only required Settings → Basic to be complete." The issue does not test Instagram separately from the Facebook Page — [Cobrasmash issue #39](https://github.com/cobrasmashbc/Cobrasmash/issues/39)
- [Dev report] meta-automation README: switched to Live 13 Jul 2026 with a privacy policy URL; "Never switch back to Development mode — dev-mode apps create posts the API calls 'published' but that are invisible to everyone without an app role"; check the permalink while logged out. The repo publishes to both Facebook Pages and Instagram — [MMH13/meta-automation](https://github.com/MMH13/meta-automation)
- [Dev report] Postiz's **Facebook** page says to set Live or posts "will display for yourself but will not be visible for other users". Its **Instagram** page has no such step — [facebook.mdx](https://github.com/gitroomhq/postiz-docs/blob/main/self-host/providers/facebook.mdx); [instagram.mdx](https://github.com/gitroomhq/postiz-docs/blob/main/self-host/providers/instagram.mdx)
- [Dev report, contrary] One project (4 Oct 2026) concluded Business-type apps have no modes, so the visibility problem only hits consumer apps. It still told the user to check the first post from a logged-out phone — [NBDPRO PR #2162](https://github.com/NBDPRO/nobigdealwithjoedeal.com/pull/2162)
- [Official] To publish an app: privacy policy URL, data deletion URL (instructions page or callback), app icon, and Data Protection Officer contact details for EU business — [Publish](https://developers.facebook.com/documentation/development/release)
- [Official] The privacy policy must be your own, publicly reachable, crawlable and not geoblocked — [Privacy policy expectations](https://developers.facebook.com/documentation/development/terms-and-policies/privacy-policy)
- [Official, cautious wording] Docs advise not switching to Live until the permissions the app requires are approved — [App Modes](https://developers.facebook.com/documentation/development/build-and-test/app-modes)

### Inferences
- That last advice is aimed at apps needing Advanced Access. An own-account app has nothing to get approved, which matches the Cobrasmash outcome.
- Safest sequence: post one test item, open the permalink in a logged-out browser, switch to Live if hidden, re-check. A free static page can host the privacy policy and deletion instructions.

### Gaps
- No clean, Instagram-only test was found for an app using the **Instagram Login** flow in Development mode. Several guides say dev mode "works" but never check public visibility.
- Could not confirm whether the DPO field is enforced for a private individual in the EU.

## Instagram Login vs Facebook Login (and the new Unified Login)

### Takeaway
For one person, "Instagram API with Instagram Login" is simplest: no Facebook Page and a token generated straight from the dashboard. Choose Facebook Login only for direct file uploads, attached music, or caption polls. A third option, Unified Login, now exists, but it needs a business portfolio.

### Cited Findings
| | Instagram Login | Facebook Login |
|---|---|---|
| Host | graph.instagram.com | graph.facebook.com, plus rupload.facebook.com |
| Facebook Page | Not required | Required, linked to the Instagram account |
| Publish permissions | instagram_business_basic, instagram_business_content_publish | instagram_basic, instagram_content_publish, pages_read_engagement (guides add pages_show_list, business_management) |
| Local video upload (resumable) | Not documented; use a public URL | Yes |
| Attach music to Reels (Audio API) | No | Yes |

- [Official] Hosts, Page requirement and scopes — [Instagram Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview); [API with Instagram Login](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login.md); [API with Facebook Login](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-facebook-login)
- Facebook Login permission list, as used by a working project — [old-money-mood-poster](https://github.com/ZakyanGrish/old-money-mood-poster)
- [Official] Resumable upload host is listed only for Facebook Login for Business — [Content Publishing](https://developers.facebook.com/documentation/instagram-platform/content-publishing)
- [Official] Instagram Audio API (1 Jun 2026) is for apps using Facebook Login — [Changelog](https://developers.facebook.com/documentation/instagram-platform/changelog/); Postiz confirms it is not available for standalone connections — [instagram.mdx](https://github.com/gitroomhq/postiz-docs/blob/main/self-host/providers/instagram.mdx)
- [Official] Old Instagram Login scope names (business_*) were to be retired on 27 Jan 2025; tutorials that use them are out of date — [API with Instagram Login](https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/)
- [Official] Newer overview pages add "Instagram API with Unified Login" and recommend it for new integrations: log in with Instagram or Facebook, no Page, but a business portfolio is required and it uses a Business Integration System User token — [Instagram Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview)
- [Dev report, 7 Nov 2026] A project that moved to Unified Login confirms no Page is needed; its notes say a business token "cannot be refreshed" and the user reconnects if it is rejected — [genfeed PR #9585](https://github.com/genfeedai/genfeed.ai/pull/9585)

### Inferences
- Unified Login's portfolio and configuration steps add work without a clear benefit for one owned account today. It is the likely long-term direction, so keep the login/token code separate from the posting code.

### Gaps
- No retirement date for Instagram Login or Facebook Login was found, nor Unified Login's launch date.
- Unified Login token lifetime was not stated in the extracts.

## Account type, tester role and developer registration

### Takeaway
The Instagram account must be Business or Creator (a free switch). Registering as a developer needs a Facebook account plus phone and email confirmation; no ID check was found in the docs. The most reported snag is the SMS code failing or looping.

### Cited Findings
- [Official] Only Instagram professional accounts (Business or Creator) are supported — [Instagram Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview)
- [Official] When generating a token in the dashboard, the Instagram account must be public, and you log in to it there — [Create a Meta app for the Instagram API](https://developers.facebook.com/documentation/instagram-platform/create-an-instagram-app)
- [Dev report] Tester role: App Roles → Add People → Instagram Tester → enter the handle, then accept the invite in Instagram under Apps and websites → Tester invites. A missing or unaccepted invite causes "Insufficient developer role" — [postiz-docs instagram.mdx](https://github.com/gitroomhq/postiz-docs/blob/main/self-host/providers/instagram.mdx)
- [Dev report, seen only as a search extract] If the Instagram account belongs to the same Meta business that owns the app, adding it as a tester may fail; the workaround given is to take the app Live — [Keryx guide](https://keryx.phpboyscout.uk/how-to/instagram-credentials/)
- [Official] Registration: log in with Facebook, accept the terms, confirm phone and email by code, pick an occupation — [Register as a Meta Developer](https://developers.facebook.com/documentation/development/register.md)
- [Official] Up to 15 apps per person when not linked to a verified business; a business portfolio can be skipped at creation — [Create an App with Meta](https://developers.facebook.com/documentation/development/create-an-app.md)
- [Dev reports, roughly 100-336 days old] SMS codes never arriving, rate limits, and a loop back to "Verify Account" — [thread 1](https://communityforums.atmeta.com/discussions/Questions_Discussions/unable-to-receive-sms-verification-code-required-to-create-meta-for-developers-a/1374269); [thread 2](https://communityforums.atmeta.com/discussions/Questions_Discussions/critical-bug-infinite-registration-loop-and-verification-failure-on-meta-for-dev/1381878)
- Meta logged an investigation into an infinite phone-verification loop, marked "Completed" — [Meta investigations](https://developers.meta.com/vr/support/investigations/?area=developer-dashboard)

### Inferences
- Use an established Facebook account with a confirmed phone rather than a new one.

### Gaps
- No official statement found that 2FA is mandatory for a solo developer.
- No reliable data on how often new developer accounts are blocked.

## Limits, media rules and unsupported features

### Takeaway
Two posts a day is far below any published cap (50 or 100 per rolling 24 hours; Meta's own pages disagree). The practical constraint is that files must sit at a public URL, and images must be JPEG.

### Cited Findings
- [Official, conflicting] Content Publishing guide: 100 API-published posts per rolling 24 hours, a carousel counts as one — [Content Publishing](https://developers.facebook.com/documentation/instagram-platform/content-publishing). Reference pages still say 50 — [media_publish](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/media_publish); [content_publishing_limit](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/content_publishing_limit)
- [Official] A Meta blog post says the limit was expanded to 100 posts a day across feed, stories and reels (search extract dates it July 2025; it surfaced with these two posts, and the exact source page was not confirmed) — [Jul 2025](https://developers.facebook.com/blog/post/2025/07/08/partnership-ads-api-new-features/); [Dec 2025](https://developers.facebook.com/blog/post/2025/12/03/instragram-api-updates/)
- [Older, 2021] The original limit was 25, which is where that number comes from — [Meta blog 2021](https://developers.facebook.com/blog/post/2021/01/26/introducing-instagram-content-publishing-api/?locale=es_LA)
- [Official] GET /{ig-id}/content_publishing_limit returns your live usage and quota — [reference](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/content_publishing_limit)
- [Official] Media must be on a publicly accessible server when you publish; Meta fetches it — [Content Publishing](https://developers.facebook.com/documentation/instagram-platform/content-publishing)
- [Official] JPEG is the only supported image format — [Content Publishing](https://developers.facebook.com/documentation/instagram-platform/content-publishing)
- [Official] Reels: MOV or MP4, H264 or HEVC, 23-60 FPS, 3 seconds to 15 minutes, 300 MB maximum, 9:16 recommended. An older copy says 60 seconds and 100 MB; some community docs say 1 GB — [IG User Media](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/media.md)
- [Dev report] Images up to 8 MB — [old-money-mood-poster](https://github.com/ZakyanGrish/old-money-mood-poster)
- [Official, conflicting] Carousels: one page says 10 items, another says 20 — [Content Publishing (docs)](https://developers.facebook.com/docs/instagram-platform/content-publishing/); [Content Publishing (documentation)](https://developers.facebook.com/documentation/instagram-platform/content-publishing)
- [Official] Unpublished containers expire after 24 hours; 400 containers per rolling 24 hours — [IG User Media](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/media)
- [Official] Not supported: filters, shopping tags, branded content tags — [Content Publishing](https://developers.facebook.com/documentation/instagram-platform/content-publishing). Story stickers (link, poll, location) — [IG User Media](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/media)
- [Official] If the account is linked to a Page that requires Page Publishing Authorization, publishing is blocked until that is completed — [Content Publishing](https://developers.facebook.com/documentation/instagram-platform/content-publishing)
- [Dev report] Instagram has no native API scheduling, so your own job must fire at posting time — [MMH13/meta-automation](https://github.com/MMH13/meta-automation)
- [Dev reports] From late May 2026, many developers got code 100 / subcode 33 on status reads even though posts went live. One Postiz user saw a Reel published three times by one job (10 Aug 2026). The Postiz issue closed without a maintainer fix — [Postiz #1562](https://github.com/gitroomhq/postiz-app/issues/1562); [Meta forum](https://developers.facebook.com/community/threads/2162512441262894/)

### Inferences
- Design for 50 a day and 10 carousel items; both are safe under either version.
- Never blindly retry media_publish. After an error, list recent media first to see whether it posted.
- Music: add it to the video file before upload if you hold the rights; in-app trending audio is not available on the Instagram Login route.

### Gaps
- Which cap applies to a specific account is only known by querying the endpoint.

## Tokens and refresh

### Takeaway
On Instagram Login, use a 60-day token and refresh it by script about monthly. It never needs a manual login unless it lapses or is revoked.

### Cited Findings
- [Official] Short-lived tokens last 1 hour and exchange for 60-day tokens through graph.instagram.com/access_token with grant_type=ig_exchange_token, server-side because it includes the app secret — [Access Token](https://developers.facebook.com/documentation/instagram-platform/reference/access_token)
- [Official] Refresh: GET https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=... The token must be at least 24 hours old, unexpired, and have instagram_business_basic. The result is valid 60 days from refresh. A token not refreshed in 60 days expires and cannot be refreshed — [Refresh Access Token](https://developers.facebook.com/docs/instagram-platform/reference/refresh_access_token/)
- [Dev report] The dashboard's "Generate access tokens → Add account" gives a 60-day token directly, so no OAuth screen has to be built. This project refreshes on the 1st of each month with a GitHub Action — [social-auto-poster](https://github.com/suprith-hub/social-auto-poster)
- [Dev report] On Facebook Login, Page tokens derived from a long-lived user token do not expire, though a password change or secret reset can invalidate them — [MMH13/meta-automation](https://github.com/MMH13/meta-automation)

### Inferences
- Refresh every 2-4 weeks and alert on failure, which leaves weeks to fix it.

### Gaps
- None material.

## Setup steps (Instagram Login, one owner)

### Takeaway
About ten steps, all free, with no review submission. Total cost is the hosting for a public file URL and a privacy page, both possible on free tiers.

### Cited Findings
1. Switch the Instagram account to Creator or Business and keep it public — [social-auto-poster](https://github.com/suprith-hub/social-auto-poster); [create an Instagram app](https://developers.facebook.com/documentation/instagram-platform/create-an-instagram-app)
2. Register at developers.facebook.com with a Facebook account; confirm phone and email — [Register](https://developers.facebook.com/documentation/development/register.md)
3. Create a Business-type app (or pick the Instagram use case) — [create an Instagram app](https://developers.facebook.com/documentation/instagram-platform/create-an-instagram-app)
4. Add Instagram → "API setup with Instagram login"; confirm instagram_business_basic and instagram_business_content_publish — [social-auto-poster](https://github.com/suprith-hub/social-auto-poster)
5. If login is refused, add the account as Instagram Tester and accept the invite — [postiz-docs](https://github.com/gitroomhq/postiz-docs/blob/main/self-host/providers/instagram.mdx)
6. Generate access tokens → Add account; save the token and Instagram user ID as secrets — [social-auto-poster](https://github.com/suprith-hub/social-auto-poster)
7. Fill in Settings → Basic (privacy policy URL, data deletion URL, icon) and switch to Live/Publish. Do **not** request Advanced Access — [Publish](https://developers.facebook.com/documentation/development/release); [Cobrasmash #39](https://github.com/cobrasmashbc/Cobrasmash/issues/39)
8. Publish: POST /{ig-id}/media with image_url, or media_type=REELS and video_url (carousels: one container per item, then a parent container); poll until FINISHED; POST /{ig-id}/media_publish — [Content Publishing](https://developers.facebook.com/documentation/instagram-platform/content-publishing)
9. Open the first post's permalink logged out — [MMH13/meta-automation](https://github.com/MMH13/meta-automation)
10. Schedule the posting job and the token refresh — [social-auto-poster](https://github.com/suprith-hub/social-auto-poster)

### Inferences
- None of these steps involves a paid Meta product.

### Gaps
- Not tested end to end; dashboard labels may differ.

## What changed in 2025-2026

### Takeaway
Nothing found removes the free own-account route. The changes add features and a third login option.

### Cited Findings
- 27 Jan 2025: old Instagram Login scope names due for retirement — [API with Instagram Login](https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/)
- 24 Mar 2025: alt_text for image posts (not Reels or Stories) — [Changelog](https://developers.facebook.com/documentation/instagram-platform/changelog/)
- 3 Dec 2025: Trial Reels via trial_params, on both login types — [Meta blog](https://developers.facebook.com/blog/post/2025/12/03/instragram-api-updates/)
- 1 Jun 2026: Instagram Audio API, Facebook Login only — [Changelog](https://developers.facebook.com/documentation/instagram-platform/changelog/)
- 22 Jun 2026: is_ai_generated parameter to apply an AI label — [Changelog](https://developers.facebook.com/documentation/instagram-platform/changelog/)
- 28 Sep 2026: caption add-ons (polls, comment prompts), Facebook Login only — [Changelog](https://developers.facebook.com/documentation/instagram-platform/changelog/)
- 9 Oct 2026: Access Verification retirement announced for Tech Providers — [Meta blog](https://developers.facebook.com/blog/post/2026/10/09/retiring-access-verification-for-tech-provider-apps/)
- By autumn 2026: Unified Login recommended for new integrations — [overview](https://developers.facebook.com/documentation/instagram-platform/overview)

### Inferences
- Set is_ai_generated where a post contains realistic AI media.

### Gaps
- The latest changelog copy found is dated 5 Oct 2026; anything later may be missing.
