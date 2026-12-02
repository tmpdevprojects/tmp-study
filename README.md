# TMP Study

TMP Study is a free, responsive revision web app for UK learners. It includes course browsing, topic starters, original flashcards and quizzes, coursework planning, official exam-board resource links, Supabase-backed accounts/progress, and optional Puter AI study help. The support address is [support@tmp-inc.uk](mailto:support@tmp-inc.uk).

The catalogue is a broad starting point, not a verified exhaustive index of every awarding organisation, subject, specification, or teaching cohort. Much of the detailed course material still needs subject-expert review. Course maps, original starter notes, flashcards, and questions are study aids; use the exact current specification supplied by your school or awarding organisation. AI-generated content is not official and may be wrong.

TMP Study itself has no subscription or paywall. Supabase, Puter, GitHub Pages, and internet access are third-party services; their availability and any provider limits are governed by those providers.

## Run locally

Requirements: Node.js 22 and pnpm 11.25.0.

```sh
pnpm install
pnpm dev
```

Open `http://localhost:3000`. To check and build:

```sh
pnpm typecheck
pnpm build
```

The static site is written to `dist/`.

## Connect your Supabase project

Public course browsing and local study mode work without an account. To create accounts and sync learner progress:

1. In Supabase, copy your project URL and **publishable** key (or legacy `anon` key). Never use a `secret` or `service_role` key in browser code.
2. Run [`supabase/migrations/001_study_progress.sql`](supabase/migrations/001_study_progress.sql) in the Supabase SQL Editor. The table stores only the signed-in user's progress and is protected by row-level security (RLS).
3. In Supabase Authentication → URL Configuration, add the deployed Pages URL to the allowed redirect URLs. For this repository the expected project URL is `https://tmpdevprojects.github.io/tmp-study/`; allow the matching wildcard path if Supabase requires it. Add your local development URL if you test email confirmation locally.
4. The public TMP Study build is preconfigured with the supplied project URL and publishable key. They are browser-visible by design; never put a `secret` or `service_role` key in the app. RLS policies, not key secrecy, protect learner rows. Build variables can override these defaults.
5. Learners can override the project URL and publishable key under **Account & settings**; an override is saved in that browser only.
6. Choose **Create account**. If email confirmation is enabled in your Supabase project, follow the email link before signing in.

The app separates guest progress from each account's local progress. Cloud reads and writes are restricted to the authenticated user ID. If Supabase is not configured or the SQL setup has not been applied, the app remains usable locally and shows a setup reminder.

## Puter AI

Puter AI is optional and user-invoked through Puter's browser SDK. It can explain a topic, draft original flashcards and quizzes, and generate original mock practice with suggested answers and indicative marking. AI requests and optional notes are sent to Puter for processing; do not enter sensitive personal information. Learners can sign in, sign out, or manually switch Puter accounts under **Account & settings**. This Puter account is separate from Supabase sign-in and does not change saved study progress. Puter controls AI availability and account limits. Always check generated answers and board-specific details against the current specification; generated content is not official and may be wrong.

## Install on a phone

The site includes a web-app manifest, standalone display setting, 192×192 and 512×512 icons, and an Apple touch icon. On Android, use the browser's **Install app** or **Add to Home screen** option. On iPhone/iPad, open the site in Safari, use **Share**, then **Add to Home Screen**. The icon is included in the app package. Internet access is required; this release does not promise offline lesson or AI access.

## Publish with GitHub Pages

The workflow at [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) builds on pushes to `main` and deploys `dist/` to GitHub Pages. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions** if it is not already enabled. The repository must be public for GitHub Free Pages. Keep Supabase user progress in Supabase, not in Git or Pages artifacts.

Optional build-time Supabase settings are stored as GitHub repository **variables** (not secrets, because they are public browser configuration): `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. If set, they override the project's browser-safe defaults; learners can still change the project in their own browser under Account & settings.

## Content and source notes

Official board hubs are linked directly in each course and in the course directory. The reviewed starting URLs and pathway caveats are listed in [`SOURCES.md`](SOURCES.md). TMP Study is independent and is not affiliated with or endorsed by any exam board.
