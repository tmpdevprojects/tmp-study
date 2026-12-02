# TMP Study — implementation and design plan

## Product goal and scope

Build TMP Study as a free, responsive study website for learners in UK school and post-16 qualification pathways. The app should include the requested qualifications and tracks, a broad subject catalogue, course-style lesson pages, polished flashcards, quizzes, original mock practice, official past-paper/specification links, student accounts and progress saved to the owner’s Supabase project, plus a WebLLM AI study assistant. The support contact is `support@tmp-inc.uk`.

Qualification routes will represent GCSE; A-level; T Level; vocational/applied pathways (including V Levels where applicable); Scottish National/Highers/Advanced Highers; and Cambridge International options. For GCSE, expose Foundation and Higher where a subject/board offers them. For science, expose Combined Science and separate Biology, Chemistry, and Physics / Triple Science routes where the board specification supports them. Do not show science-only tracks on unrelated subjects. “C-level” is not an unambiguous UK qualification label; until clarified, model it as a configurable/custom course level so it is not silently misrepresented.

The course directory will include subjects and board selectors with current official specification and past-paper resource links for AQA, Pearson Edexcel, OCR, WJEC/Eduqas, CCEA, Qualifications Scotland/SQA, and Cambridge International. It will give each course a consistent structure for units, topics, lessons, revision notes, flashcards, practice questions, and board resources. Starter material and generated work must be original; do not copy Save My Exams or reproduce entire protected specifications, exam papers, mark schemes, or third-party coursework. Official board pages will be linked so learners can confirm the precise specification and access official past papers.

The course identity is **board + qualification + subject + audited course_variant_id + science_route + track_id**, with the mapped topic included for bank and study-progress identity. Foundation/Higher and Combined/separate science route are independent dimensions whenever both apply. The expanded roster defines 1,722 verified topic units across 76 packs at 50 flashcards and 54 questions each (179,088 planned items); the user directed that all seven verified boards be authored in parallel after identity support is complete. Cambridge's 255 topic units remain a separately labelled provisional phase until its topic-to-syllabus mappings are verified. No pack is enabled until its exact variant/route/tier key is validated.

“Fully correct and enriched across every subject and every specification” cannot responsibly be promised by a one-pass build. The app should be designed for expansion, distinguish reviewed content from AI-generated practice, show board/qualification/topic tags and source links, and clearly label generated questions as non-official. Where the app does not yet contain a reviewed lesson for a course/topic, it should say so and offer the specification link or ask the learner to provide the relevant topic/objective to the AI tutor. AI output is a study aid, not a substitute for teacher judgement or the current exam specification.

## Implementation approach

Use React, TypeScript, and Vite as a multi-file, static-front-end application. The requested external services are explicit: Supabase Auth and Postgres for student accounts/progress, and WebLLM.js for tutoring, lesson support, and original mock/quiz generation. Do not enable Manus-managed database, authentication, or a paid server unnecessarily. Browser code may only use a Supabase publishable/legacy anon key protected by row-level security; never ship a Supabase secret/service-role key. Include a minimal SQL setup for the owner to create a user-owned progress table with RLS and clear setup instructions. Until a Supabase project URL and safe public key are configured, local study mode should still work, with progress stored on the device.

WebLLM requests will be user-initiated and clearly indicated. AI actions include explain-this-topic tutoring, structured lesson/summary generation, make flashcards, quiz me, and create an original mock practice set with suggested answers and marking guidance. The app will request board, qualification, subject, course variant, science route, tier/track, topic, question style, and length where relevant; responses will be labelled AI-generated, and users will be reminded to verify them against the official specification. Do not promise that WebLLM output is inherently correct; local inference has no provider request quota, but it depends on compatible WebGPU hardware and sufficient device memory. For the pre-authored bank corpus, use a bounded-concurrency structured-generation pipeline over the full verified roster, with per-topic schema/count checks and targeted retries; publish only validated packs with source/status metadata.

### Main modules

- `src/App.tsx`: hash-routed application shell, dashboard, course browser/room, flashcards, quizzes, coursework guide, AI assistant, account and settings views.
- `src/data/`: qualification routes, broad subject catalogue, official board resource hubs, and original starter lessons/questions/flashcards.
- `src/lib/`: Supabase configuration/auth and account-scoped local/cloud progress helpers, plus the WebLLM AI adapter, RAM-aware model selection, model-readiness checks, disposed WebGPU-session recovery and response validation.
- `src/styles.css`: responsive visual system, course/flashcard/quiz/account components, accessibility states and reduced-motion behavior.
- `supabase/migrations/`: SQL schema and user-owned RLS policies for progress.
- `public/`: route manifest, browser favicon, PWA manifest, install icons and touch icon.
- Root/deployment files: Vite/TypeScript and pnpm configuration, `README.md`, `.env.example`, source notes, and a GitHub Actions Pages workflow; do not commit real credentials or learner data.

A student can explore and use public course content before signing in. Signing up/signing in with Supabase enables cloud-synced progress; signing out must not expose another user’s records. If credentials are unavailable or an integration is disabled, local learning tools remain usable and the connection/setup state is explained in the UI.

## Design direction

Tail-sampled style options for planning: **Study atelier editorial — 0.04**, **Neo-brutalist exam lab — 0.07**, **Soft academic notebook — 0.09**. Choose **Study atelier editorial**.

- **Design movement:** contemporary learning-product editorial, with the clarity of a well-designed study journal rather than a generic admin dashboard.
- **Core principles:** make the next study action obvious; keep course/board context visible; use readable generous type; reward progress without gamifying grades or shaming learners.
- **Color philosophy:** warm parchment and deep ink create a calm reading surface; an ownable electric-lilac accent signals TMP Study actions; lime and coral are used sparingly for progress and feedback.
- **Layout paradigm:** compact left navigation on wide screens, an off-canvas navigation drawer on narrow screens, and a flowing dashboard with a strong “continue studying” area plus offset resource and progress panels.
- **Signature elements:** oversized course-index numerals; slim “board / level / tier” context chips; large tactile flashcard faces with a subtle ruled-paper edge.
- **Interaction philosophy:** instant local feedback, clear save state, keyboard support, and no modal maze. Card review should feel deliberate and controllable; AI tools should explain what is generated and what remains to verify.
- **Animation:** short, restrained transitions; flip cards with a quick 3D rotation; honor reduced-motion preferences; never make essential state depend on animation.
- **Typography system:** Manrope for UI and headings, with a system sans fallback; a restrained mono face for course codes, units, and source labels. Keep body text comfortably readable.
- **Brand essence:** a free, course-aware revision space for UK learners; precise, encouraging, and practical.
- **Brand voice:** headlines sound calm and action-led; buttons name the task. Examples: “Pick up where you left off.” and “Make a fresh practice set.”
- **Wordmark and logo:** a custom TMP monogram built from three offset page/track bars, paired with a bold TMP Study wordmark; inline SVG/CSS so the product can ship without stock imagery.
- **Signature brand color:** vivid lilac on parchment/ink, with small lime progress markers.

## Delivery and integration

Save the implementation in the initialized `/home/ubuntu/tmpstudy` project. Use the WebDev preview/build flow to verify the user-facing app. The user-confirmed connection to `tmpdevprojects/tmp-study` has completed; the repository is currently public as explicitly approved. Deploy the finished Vite build to GitHub Pages through the checked-in GitHub Actions workflow. Use hash-based client routing and relative asset paths so project-site URLs work. The published Pages website, learning catalogue, and original practice content will be public; student account data and progress remain in Supabase and must never be committed or copied into the public repository.

GitHub Pages is available for public repositories on GitHub Free and for private repositories on qualifying paid plans. The user approved public visibility for this project; making the repository public exposes its source and original course content. See [GitHub Pages availability](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) and [GitHub Pages quickstart](https://docs.github.com/en/pages/quickstart).

Keep real Supabase credentials out of source control. Include clear setup notes for configuring the Supabase project URL/publishable key and authentication redirect URLs, running the SQL/RLS setup, and letting the GitHub Actions build deploy the site. Add a no-cost/free-use statement while explaining that WebLLM or hosting quotas and the learner’s internet connection are governed by those providers.
