# Command Centre: LinkedIn kit

Live app: https://sudo-nkop.github.io/Comand-centre/ (check this link opens before you post)
Code: https://github.com/sudo-nkop/Comand-centre

All screenshots and the video use made-up demo data, not real tasks.

---

## 1. Projects section (Profile → Add section → Projects)

**Project name**
Command Centre: a personal productivity dashboard

**Dates**
May 2026 – Present

**Project URL**
https://sudo-nkop.github.io/Comand-centre/

**Description** (about 1,100 characters; the limit is 2,000)

> A productivity web app that puts tasks, time tracking, goals, notes and stats on one screen. It runs in the browser with no install and no account, and can sync across devices through your own Google Drive.
>
> What it does:
> • To-do list with priorities, tags, due dates and a timer on each task. A running timer stops after an hour and asks whether you want to keep going.
> • Goals with milestones and linked tasks. Progress updates as you tick milestones off.
> • Notes with tags, pinning and search.
> • Stats board (Chart.js): tasks completed and hours tracked over the last 7 days, a priority split, goal progress, and your current streak.
> • Three visual themes (AI, Finance, Content), each with light and dark mode.
> • Optional Google Drive sync over OAuth 2.0. Data stays in the user's own Drive, and each record is merged by its own timestamp so two devices don't overwrite each other.
>
> How it's built: plain JavaScript ES modules, no framework and no build step, about 4,000 lines of JS and CSS. It saves to localStorage first, so your data never depends on a server. GitHub Actions deploys it to GitHub Pages on every push.

**Skills** (add up to 5)
JavaScript · Front-End Development · OAuth 2.0 · Google Drive API · UI Design
(Other options: Chart.js, GitHub Actions, CSS, Responsive Web Design)

**Media:** attach `command-centre-demo.mp4` (or `screenshots/dashboard-ai-dark.png` if it won't take video) and `themes-collage.png`.

---

## 2. Feed post. Pick one.

### Option A: the story (recommended)

> I kept my to-dos in one app, my time tracking in another and my goals in a notes file. None of them talked to each other, so I built one that does.
>
> Command Centre is a dashboard for tasks, timers, goals and notes. Some things I learned building it:
>
> → Save locally first. Everything goes to localStorage, so your data stays in your browser and nothing waits on a server. Google Drive sync is optional and happens in the background.
> → Syncing is harder than it looks. Two devices editing the same data will overwrite each other unless you merge carefully. I merge each task, goal and note separately and keep whichever copy was edited last.
> → You don't always need a framework. It's plain JavaScript modules with no build step. You can open index.html and it runs.
> → Small details matter. A timer you forget about ruins your stats, so timers now stop after an hour and ask if you're still working.
>
> It also has a stats board, goals with milestones linked to tasks, and three themes with light and dark mode.
>
> Try it (no sign-up): https://sudo-nkop.github.io/Comand-centre/
> Code: https://github.com/sudo-nkop/Comand-centre
>
> Feedback welcome, especially on what you'd want a dashboard like this to track.
>
> #javascript #webdevelopment #productivity #buildinpublic #frontend

### Option B: short

> New project: Command Centre 🚀
>
> One dashboard for tasks, timers, goals, notes and stats. Plain JavaScript, no framework, no build step. It syncs across devices through your own Google Drive.
>
> → Timer on every task
> → Goals with milestones and linked tasks
> → 7-day stats with Chart.js
> → 3 themes × light/dark
>
> Live demo: https://sudo-nkop.github.io/Comand-centre/
> Code: https://github.com/sudo-nkop/Comand-centre
>
> #javascript #webdev #productivity #sideproject

### Option C: technical

> I shipped a productivity app with no framework and no build step. Here's how it works.
>
> Command Centre is about 2,300 lines of JavaScript ES modules, 1,800 lines of CSS, and two libraries from a CDN (Chart.js for charts, Lucide for icons).
>
> 🔹 State: one store object holds all the data, with a small `on/emit` event bus for timer and sync updates. Each view is a render function that returns HTML.
> 🔹 Persistence: saves to localStorage on every change. Drive saves are debounced to 4 seconds.
> 🔹 Sync: OAuth 2.0 redirect flow and Drive REST v3. The merge rule is "newest edit wins" per record, by `updatedAt`, not for the whole file.
> 🔹 Theming: CSS custom properties under `data-theme` × `data-mode`, set by an inline script before first paint so the page doesn't flash the wrong theme.
> 🔹 Deploy: a GitHub Actions workflow publishes to Pages on every push to main.
>
> Things I'd do next: a PWA install with an offline cache, keyboard shortcuts, and conflict handling that keeps both versions instead of picking one.
>
> Demo: https://sudo-nkop.github.io/Comand-centre/
> Repo: https://github.com/sudo-nkop/Comand-centre
>
> #javascript #frontend #webdevelopment #oauth #githubactions

---

## 3. Media and when to post

**For the feed post**, use one of:
- **Video (best reach):** `command-centre-demo.mp4`, 37 seconds, 1440×900. It walks through dashboard → start a timer → todos → goals → stats → notes → every theme. LinkedIn autoplays it muted, which is fine because it has no sound.
- **Carousel of images**, in this order:
  1. `screenshots/dashboard-ai-dark.png`: the hero shot
  2. `screenshots/stats-ai-dark.png`: charts
  3. `screenshots/goals-ai-dark.png`: milestones and linked tasks
  4. `screenshots/todos-ai-dark.png`: priorities, tags, timers
  5. `themes-collage.png`: all 6 theme combinations

**Alt text** (paste into LinkedIn's "Alt text" field):
- Dashboard: "Command Centre dashboard in dark purple theme showing tasks done today, 4h42m tracked, upcoming tasks with priority badges and timers, goal progress bars, and recent notes."
- Stats: "Stats board with completion rate, total time tracked, 7-day streak, a bar chart of tasks completed and a line chart of hours tracked over the past week."
- Goals: "Goal cards with progress bars, milestone checklists, linked tasks and days remaining."
- Todos: "To-do list with filters, priority and tag badges, due dates, and per-task time totals."
- Collage: "Six versions of the same dashboard: AI, Finance and Content themes, each in dark and light mode."

**When to post:** Tuesday to Thursday, 8–10am in your time zone. Put the links in the post itself. Some people move them to the first comment to help reach, but a no-sign-up demo link is worth keeping visible.

---

## 4. Optional: an "Experience" or "Featured" line

> Built and deployed Command Centre, a no-framework JavaScript productivity app with Google Drive sync (OAuth 2.0), Chart.js analytics, and CI/CD to GitHub Pages.
