# LinkedIn and YouTube: free API posting to your own accounts (state as of 21 December 2026)

**How this was researched (applies to every section).** Direct fetches of learn.microsoft.com and developers.google.com were blocked by this session's network settings. All statements attributed to those sites, to support.google.com and to linkedin.com/help come from search-engine extracts of the pages, not from reading the full pages. GitHub pages and raw files were read directly. Labels: **[Official]** = extract of a platform's own page; **[Developer]** = GitHub/blog report; **[Old]** = older than about a year or superseded.

## 1. Bottom line: can an individual post about 2 a day for free, without review, partner approval or an audit?

### Takeaway
LinkedIn personal profile: yes. YouTube own channel: yes, since 2 November 2026, when Google reversed the rule that locked uploads from unaudited projects to private. LinkedIn company Page: no, that needs an application and approval.

### Cited Findings
- [Official] LinkedIn `w_member_social` (product "Share on LinkedIn") is an open permission, added self-service from the app's Products tab — [Getting Access to LinkedIn APIs](https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access)
- [Official] YouTube revision history, 2 Nov 2026: videos uploaded via `videos.insert` from unverified API projects are no longer restricted to private viewing mode; this reverses the policy announced 28 July 2020 — [YouTube revision history](https://developers.google.com/youtube/v3/revision_history)
- [Official] Default YouTube allocation includes 100 `videos.insert` calls a day — [Quota and Compliance Audits](https://developers.google.com/youtube/data/guides/quota_and_compliance_audits)
- [Official] LinkedIn Community Management API (needed for company Pages) is limited to registered legal organizations and commercial use cases — [Community Management App Review](https://learn.microsoft.com/en-us/linkedin/marketing/community-management-app-review?view=li-lms-2026-06)

### Inferences
- 2 posts a day is roughly 1-2% of the published LinkedIn member limit (150) and 2% of the YouTube upload allocation (100). Limits are not the constraint on either platform.
- The real ongoing cost is a LinkedIn re-login about every 60 days.

### Gaps
- No first-hand report was found of someone confirming, after 2 Nov 2026, that a public or `publishAt` upload from an unaudited project stayed public. A single test upload should be done before building on this.

## 2. LinkedIn: is "Share on LinkedIn" self-serve, and is a company Page needed?

### Takeaway
The product is self-serve. Creating the app still requires attaching a LinkedIn Page, but an empty Page you administer yourself is reported to work.

### Cited Findings
- [Official] Open permissions are the only ones available to all developers without special approval — [Getting Access](https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access)
- [Official] API products available to individual developers have a default Page associated with them, which must be selected to continue app creation — [Create a new app for a LinkedIn Page](https://www.linkedin.com/help/linkedin/answer/a1667239), [Associate an app with a LinkedIn Page](https://www.linkedin.com/help/linkedin/answer/a548360) (the extract did not make clear which of the two pages carries this sentence)
- [Official] The app form offers "Create a new LinkedIn Page"; the selected company acts as the app's publisher — [Associate an app](https://www.linkedin.com/help/linkedin/answer/a548360)
- [Official] App verification: the developer generates a unique URL, and a Page super admin has 30 days to approve it — [App verification request](https://www.linkedin.com/help/linkedin/answer/a1665329)
- [Developer, December 2026, tested live on version 202611] A Page is required even for personal posting; an empty one you create works; "Share on LinkedIn" and "Sign In with LinkedIn using OpenID Connect" were approved instantly — [linkedin-mcp README](https://github.com/Nuprostochuvak/linkedin-mcp)
- [Developer] A third-party guide says a super admin must verify the app, and that most products cannot be added to an unverified app — [Zernio](https://zernio.com/blog/linkedin-posting-api)
- [Official] A LinkedIn profile is needed to create a Page, and the account needs "enough connections"; no number given — [Create a LinkedIn Page best practices](https://www.linkedin.com/help/linkedin/answer/a553289)

### Inferences
- "Verification" here means the Page admin approving the app via a link. Someone who owns both the Page and the app can approve it themselves. It is not identity verification and not a verified badge on the Page.

### Gaps
- Official text stating whether app verification is mandatory for "Share on LinkedIn" specifically was not found. Plan to do it; it is one click for a self-owned Page.
- A very new LinkedIn account may be unable to create a Page; the threshold is not published.

## 3. LinkedIn: what can be posted to a personal profile, and what are the limits?

### Takeaway
Text, images and video are all supported. The published limit is 150 requests per member per day.

### Cited Findings
- [Official, extract says the page is about 685 days old] 150 requests per member and 100,000 per application per day, reset at midnight UTC — [Share on LinkedIn](https://learn.microsoft.com/en-us/linkedin/consumer/integrations/self-serve/share-on-linkedin)
- [Official] Standard limits are otherwise not published; check the app's Analytics tab — [Rate limits](https://learn.microsoft.com/en-us/linkedin/shared/api-guide/concepts/rate-limits)
- [Official] The self-serve guide covers video: same request as an image share, with `shareMediaCategory` set to `VIDEO` and the `feedshare-video` upload recipe — [Share on LinkedIn](https://learn.microsoft.com/en-us/linkedin/consumer/integrations/self-serve/share-on-linkedin)
- [Official] Newer Videos API: MP4, 3 seconds to 30 minutes, 75 KB to 500 MB. The same page also mentions a 5 GB maximum in a field description. `w_member_social` is listed as a valid permission — [Videos API](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/videos-api?view=li-lms-2026-04)
- [Official] In-app uploads for members: up to 5 GB, 15 minutes on desktop, 10 minutes on mobile — [Video sharing troubleshooting](https://www.linkedin.com/help/linkedin/answer/a548372)
- [Developer] A Socioboard pull request reports MP4 posts to a personal profile working live, and that a token with only `w_member_social` may get a 403 when polling video status — [Socioboard PR 463](https://github.com/Socioboard-developers/Socioboard-5.0/pull/463) (via search extract)
- [Official] `w_member_social` is write-only for media: it cannot GET `/rest/images` — [Images API](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/images-api?view=li-lms-2025-11)
- [Developer] Self-serve apps could post text and images and delete own posts, but not comment, read the feed or read analytics — [linkedin-mcp README](https://github.com/Nuprostochuvak/linkedin-mcp)
- [Developer] Postiz code caps text at 3,000 characters and allows one video per post — [Postiz LinkedIn provider](https://github.com/gitroomhq/postiz-app/blob/main/libraries/nestjs-libraries/src/integrations/social/linkedin.provider.ts)

### Inferences
- Keep videos to MP4, under 500 MB and under 15 minutes to stay inside every published figure.
- The API has no scheduling field in anything found here. The scheduler must hold the post and call the API at posting time.

### Gaps
- 500 MB vs 5 GB is unresolved on LinkedIn's own page.
- No clean live test of video on a purely self-serve app was found; the Socioboard author could not tell which code path ran.

## 4. LinkedIn: what does posting to a company Page need?

### Takeaway
A separate app, an application for the Community Management API, and a registered organization. It is not a realistic route for an individual hobby tool.

### Cited Findings
- [Official] Access is limited to registered legal organizations and commercial use cases; LinkedIn can suspend access after approval — [App Review](https://learn.microsoft.com/en-us/linkedin/marketing/community-management-app-review?view=li-lms-2026-06)
- [Official] Development tier: 500 calls per app and 100 per member per 24 hours, intended for building and testing within 12 months. Standard tier: no such restrictions, needs a screen recording and test credentials — [Increasing Access](https://learn.microsoft.com/en-us/linkedin/marketing/increasing-access?view=li-lms-2026-06)
- [Official] `w_organization_social` only works for members holding a qualifying role on the Page — [Posts API](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api?view=li-lms-2025-11)
- [Official] The Community Management API generally must be the only product on the app, so it cannot share the "Share on LinkedIn" app — [Migration guide](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/community-management-api-migration-guide?view=li-lms-2026-06)
- [Developer] Reviewers for Development tier want a business email and a verified organization, website and domain; personal addresses fail — [Adeli](https://www.tryadeli.com/blog/linkedin-community-management-api)

### Inferences
- Free workaround: schedule Page posts by hand in LinkedIn's own scheduler (section 5).

### Gaps
- Approval times and rejection rates were not found.

## 5. LinkedIn: tokens, re-authorising, versioning, and the native alternative

### Takeaway
Tokens last 60 days and self-serve apps get no refresh token, so the user must sign in again about six times a year. Versioned endpoints also need a version bump about once a year.

### Cited Findings
- [Official] Access tokens are issued with a 60-day lifespan; programmatic refresh tokens are available only to a limited set of partners — [Authorization code flow](https://learn.microsoft.com/en-us/linkedin/shared/authentication/authorization-code-flow), [Refresh tokens](https://learn.microsoft.com/en-us/linkedin/shared/authentication/programmatic-refresh-tokens)
- [Developer] Several self-hosted tools report the same and remind the user before expiry, e.g. [BlogCaster issue](https://github.com/mustafabutt-dev/BlogCaster/issues/2); one live-tested tool renews by re-running its login — [linkedin-mcp README](https://github.com/Nuprostochuvak/linkedin-mcp)
- [Official] Each monthly version is supported for at least one year; requests without the version header are not defaulted to the newest — [Versioning](https://learn.microsoft.com/en-us/linkedin/marketing/versioning?view=li-lms-2026-10)
- [Official] 202510 sunset 15 Oct 2026 — [Versioning](https://learn.microsoft.com/en-us/linkedin/marketing/versioning?view=li-lms-2026-10); 202511 sunset 16 Nov 2026 is reported by [distk.in](https://distk.in/blog/linkedin-marketing-api-version-sunset-2026.html)
- [Developer] 202601 sunsets 15 Jan 2027 — [Cascads](https://cascads.com/guides/linkedin-marketing-api-version-sunset/)
- [Developer] 202611 is in live use: Postiz hard-codes it — [Postiz source](https://github.com/gitroomhq/postiz-app/blob/main/libraries/nestjs-libraries/src/integrations/social/linkedin.provider.ts)
- [Official] Native scheduling on personal profiles: 10 minutes to 3 months ahead — [Schedule posts](https://www.linkedin.com/help/linkedin/answer/a1347212). Company Pages: 1 hour to 3 months ahead, super or content admin only — [Schedule a Page post](https://www.linkedin.com/help/linkedin/answer/a1419179)

### Inferences
- Setup steps, assembled from the findings above:
  1. Create an empty LinkedIn Page (or use one you administer).
  2. Create an app at the LinkedIn developer site and attach that Page (or the default individual-developer Page if the form offers it).
  3. Generate the app verification link and approve it as Page super admin.
  4. On the Products tab add "Share on LinkedIn" and "Sign In with LinkedIn using OpenID Connect".
  5. On the Auth tab add the scheduler's redirect URL and copy the client ID and secret.
  6. Sign in once with scopes `openid profile w_member_social`; store the token and its expiry date.
  7. Get the member ID from `/v2/userinfo` (`sub`) and post as `urn:li:person:{sub}` to `/rest/posts` with `LinkedIn-Version: 202611`.
  8. Alert about 10 days before day 60, then sign in again.
- A version pinned at 202611 should last until about November 2027.

### Gaps
- Whether re-authorising is a silent redirect or a full consent screen when the old token is still valid was not confirmed.

## 6. YouTube: are API uploads from unaudited projects still locked to private?

### Takeaway
No, according to Google's current docs, as of 2 November 2026. Most online guides and one YouTube Help page still describe the old lock, so expect contradictory advice.

### Cited Findings
- [Official] 2 Nov 2026 entry: uploads via `videos.insert` from unverified projects "are no longer restricted to private viewing mode"; reverses the 28 July 2020 policy. If `privacyStatus` is omitted the video defaults to public, though some uploads may default to private because of creator account settings — [Revision history](https://developers.google.com/youtube/v3/revision_history) (wording from search extracts, consistent across three separate searches)
- [Official] The upload guide says no API Compliance Audit is needed to upload public or unlisted videos — [Upload a Video](https://developers.google.com/youtube/data/guides/uploading_a_video)
- [Secondary] The `videos.insert` reference is quoted as "Videos uploaded from unverified API projects are not restricted to private viewing mode." — [ShipContent](https://www.shipcontent.com/blog/youtube-api-uploads-no-longer-forced-private)
- [Developer] Projects changed their code on this basis — [robot-arms PR 78, merged 19 Nov 2026](https://github.com/vertical-cloud-lab/robot-arms/pull/78); [social-sdk PR 186](https://github.com/opencoredev/social-sdk/pull/186). Neither records a real test upload.
- [Developer] One issue dates the docs change to 15 Oct 2026 and planned to settle the matter with a real upload; no result seen — [memry issue 3332](https://github.com/memrynote/memry/issues/3332)
- **Conflict** [Official] YouTube Help still says videos locked because of an unverified API service cannot be appealed and must be re-uploaded through a verified service or the YouTube app/site — [Videos locked as private](https://support.google.com/youtube/answer/7300965?hl=en). ShipContent says this text was still live on 6 Nov 2026.
- **Conflict** [Official, stale copies] Some indexed copies of the Videos reference still carry the 2020 wording — [Videos reference](https://developers.google.com/youtube/v3/docs/videos?hl=en)
- [Old, superseded] Before 2 Nov 2026 the lock applied to any project created after 28 July 2020. It was a property of the API project, not the channel, so uploading to your own channel gave no exemption — [CodeWords](https://www.codewords.ai/blog/automatic-youtube-uploader)
- [Developer] Videos uploaded before 2 Nov 2026 may still be locked — [robot-arms PR 78](https://github.com/vertical-cloud-lab/robot-arms/pull/78)

### Inferences
- The revision history is newer and more specific than the Help page, which describes videos already locked. Treat the lock as lifted for new uploads.
- Under the old rule the owner could not simply switch a locked video to public. That matters only for videos uploaded before the change.

### Gaps
- No verified first-hand test after the change. No official statement on whether previously locked videos were released.

## 7. YouTube: does `publishAt` scheduling work for an unaudited project?

### Takeaway
It should now work, because the lock that defeated it is gone. No one was found confirming it with a live test.

### Cited Findings
- [Official] `status.publishAt` can be set only when `privacyStatus` is `private` and the video has never been published; a past time publishes immediately — [Videos reference](https://developers.google.com/youtube/v3/docs/videos?hl=en)
- [Old, superseded] Under the old rule the field was accepted but the video stayed private at its publish time — [Bardo issue 78, 3 Oct 2026](https://github.com/fernandolisboa/bardo/issues/78)
- [Developer] Postiz does not use `publishAt`; it uploads at posting time with the chosen privacy status — [Postiz YouTube provider](https://github.com/gitroomhq/postiz-app/blob/main/libraries/nestjs-libraries/src/integrations/social/youtube.provider.ts)

### Inferences
- `publishAt` lets the scheduler upload hours ahead, so it need not be running at publish time. The fallback is uploading with `privacyStatus: public` at the scheduled time.

### Gaps
- No post-change live test of `publishAt` from an unaudited project.

## 8. YouTube: the compliance audit

### Takeaway
It is now needed only to get more than the default quota, which 2 uploads a day will never approach. Skip it.

### Cited Findings
- [Official] Quota beyond the default requires completing an audit showing compliance with the API Terms — [Quota and Compliance Audits](https://developers.google.com/youtube/data/guides/quota_and_compliance_audits); form: [Audit and Quota Extension form](https://support.google.com/youtube/contact/yt_api_form?hl=en)
- [Secondary] Google publishes no turnaround time and the outcome is not guaranteed — [Outstand](https://www.outstand.so/blog/youtube-api-pricing-quota)
- [Developer, single anecdote] One developer submitted twice over a couple of months with no reply — quoted in [DEV Community](https://dev.to/pikacho/youtube-api-quota-in-2026-what-10000-units-buy-and-how-to-get-more-data-3j4e) (attribution among the search results uncertain)

### Gaps
- No official cost statement, typical duration, or pass rate for personal-use tools was found.

## 9. YouTube: quota and uploads per day

### Takeaway
100 API uploads a day per project by default. The widely quoted "1,600 units, about 6 uploads a day" is out of date.

### Cited Findings
- [Official] Since 1 June 2026 `videos.insert` and `search.list` have their own buckets. `videos.insert` costs 1 unit in the Video Uploads bucket, 100 calls a day; everything else shares 10,000 units a day — [Quota and Compliance Audits](https://developers.google.com/youtube/data/guides/quota_and_compliance_audits), [Videos: insert](https://developers.google.com/youtube/v3/docs/videos/insert)
- [Old, superseded; secondary] On 4 Dec 2025 the cost dropped from about 1,600 to about 100 units — [kxdevelopers](https://kxdevelopers.com/blogs/youtube-data-api-upload-quota-explained)
- [Official] Separately, each channel has a daily upload cap across desktop, mobile and API combined. The number is not published and varies by region and channel history; the fix is to wait 24 hours — [Common uploading errors](https://support.google.com/youtubecreatorstudio/answer/10383400?hl=en-GB)
- [Community] Users report roughly 10-15 a day for ordinary channels, up to 100 with more verification — [YouTube Community](https://support.google.com/youtube/thread/374458433/uploading-short-video-is-there-a-limit-a-day?hl=en)

### Inferences
- 2 a day fits under every figure, including the lowest community-reported channel cap.

### Gaps
- The exact channel cap is unpublished.

## 10. YouTube: Google sign-in (OAuth) status

### Takeaway
Do not leave the app in "Testing", where logins die after 7 days. Use Personal mode if the console offers it, otherwise publish to "In production" and click through the warning. No Google verification is needed for solo use.

### Cited Findings
- [Official] In Testing, test-user authorizations and refresh tokens expire after 7 days — [Manage App Audience](https://support.google.com/cloud/answer/15549945?hl=en)
- [Official] Personal mode apps need no OAuth verification, are not subject to the user cap or the 7-day expiry, and show no unverified-app screen — [Manage App Audience](https://support.google.com/cloud/answer/15549945?hl=en). They are bound to the Google Account that created them.
- [Official] Verification can be skipped when the app is used by fewer than 100 people all known to the developer; the unverified screen and 100-user cap still apply — [When is verification not needed](https://support.google.com/cloud/answer/13464323), [OAuth verification FAQs](https://support.google.com/cloud/answer/9110914?hl=en-GB)
- [Community] Production refresh tokens generally last until revoked or unused for about six months; tokens issued during Testing keep their 7-day limit, so sign in again after publishing — [Google Health Community](https://support.google.com/googlehealth/thread/473830953/does-a-single-user-personal-app-need-casa-verification-to-move-from-testing-to-production?hl=en)
- [Developer] A solo project used exactly this route: External, then Publish app, accept the click-through warning — [memry issue 3332](https://github.com/memrynote/memry/issues/3332)
- [Official] `youtube.upload` is the "Manage your YouTube videos" scope — [OAuth scopes](https://developers.google.com/identity/protocols/oauth2/scopes); some YouTube Data API scopes are sensitive — [FAQs](https://support.google.com/cloud/answer/9110914?hl=en-GB)

### Inferences
- Setup steps, assembled from the findings above:
  1. Create a Google Cloud project and enable YouTube Data API v3.
  2. Set up OAuth in Personal mode; if unavailable for YouTube, choose External and press "Publish app".
  3. Create an OAuth client, with the scheduler's redirect URL.
  4. Sign in once as the channel owner with `youtube.upload` and offline access; click through the warning if shown; store the refresh token.
  5. Upload with `videos.insert`, always setting `privacyStatus` explicitly: `public`, or `private` plus a future `publishAt`.
  6. Test with one throwaway video and check from a logged-out browser that it is public.
- Editing a video after upload (including its privacy) needs a broader scope than `youtube.upload`, or YouTube Studio.

### Gaps
- Not confirmed that Personal mode accepts YouTube scopes; the Google guides found show it for Workspace connectors.
- Not confirmed that `youtube.upload` itself is classed as sensitive; the Cloud console marks sensitive scopes.

## 11. YouTube's own free alternative

### Takeaway
YouTube Studio already schedules and batch-uploads for free with no developer setup, and handles 2 videos a day easily.

### Cited Findings
- [Official] Up to 15 videos can be uploaded at a time — [Upload YouTube videos](https://support.google.com/youtubecreatorstudio/answer/57407?hl=en&co=GENIE.Platform%3DDesktop)
- [Official] Date, time and time zone can be set; the video stays private until then — [Schedule video publish time](https://support.google.com/youtube/answer/1270709?hl=en-GB)
- [Official] Phone verification unlocks videos over 15 minutes and custom thumbnails — [Phone verification](https://support.google.com/youtube/answer/9722880?hl=en). This also affects API use: Postiz reports thumbnail failures on channels without it — [Postiz YouTube provider](https://github.com/gitroomhq/postiz-app/blob/main/libraries/nestjs-libraries/src/integrations/social/youtube.provider.ts)

### Inferences
- One batch of 14 videos covers a week at 2 a day. This is the zero-risk fallback if the API test in section 10 fails.

### Gaps
- None material.
