# Darshan Shah

A static Astro portfolio with a fixed, scroll-controlled reading experience. [Watch the project walkthroughs](review/motion/projects.mp4). [Watch the 21-second scroll preview](review/motion/scroll.mp4). [Watch the six-second opening flight](review/motion/flight.mp4). Trees, mountains, sun and birds move independently across a continuous ink landscape. Typography, controls, illustrations and résumé content use HTML, SVG and CSS. No WebGL, remote fonts, microphone, API key or live model is required.

## Local setup

Use Node.js 24 and npm. From this directory run

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Open [the portfolio](http://127.0.0.1:4321/), [Quick view](http://127.0.0.1:4321/quick/) or the [printable résumé](http://127.0.0.1:4321/resume/). The public résumé PDF and HTML profile omit the phone number. Download links serve the phone-free résumé with photo.

## Tools and workflow

[Watch the toolkit and workflow](review/motion/workflow.mp4)

The [toolkit](http://127.0.0.1:4322/?chapter=tools) and [workflow](http://127.0.0.1:4322/?chapter=workflow) are two parts of the fourth chapter. Scroll through them or select a row to move to that step. The sample follows the same voice note from a sketch to an API response, test cases and a review screen. All examples use local data. Quick view lists the full stack at `/quick/#toolkit`.

Edit `toolkit` and `workflow` in `src/content.ts`. The four rows in each match the drawing order in `src/components/Sheets.astro` and `src/components/Blueprint.astro`. Adjust their scroll positions with `toolStops` and `processStops` in `src/scripts/score.ts`. Keep the last workflow step before the career timeline at 60.5%. The gallery still opens at 72%.

## Pip and the project stories

[Pip on desktop](review/guide/1440x900-welcome.jpg) · [Pip on mobile](review/guide/390x844-chat.jpg) · [Live Android app](review/guide/1440x900-case0.jpg) · [Revenue simulator](review/guide/1440x900-lab1.jpg)

Pip’s expression and chapter tips follow the scroll position. Tap Pip to ask about the work, background, skills, availability or résumé. The chat matches text against a local set of portfolio topics and uses the current project for follow-up questions. It has no external model or backend. The transcript stays in memory while the page remains open. Visitors can close the dialog with Escape.

The [Traxpend case study](http://127.0.0.1:4322/work/traxpend/) links to the web product, the [download page](https://www.traxpend.com/download) and Google Play. The Android image in the case study comes from the [official product screen](https://www.traxpend.com/images/app-screens/01.png). The gallery uses illustrations with sample data. The case study lets visitors adjust an unequal split and record a partial repayment. The [Revenue Sensor case study](http://127.0.0.1:4322/work/revenue-sensor/) credits Vasundhara Solutions Lab LLP and Scale Sensor. Visitors can move a sample budget between two channels and compare returns under fixed assumptions.

## Editing

- Update the chapter prompts, chat rules and suggestions in `src/scripts/guide.ts`. Edit the pixel character in `src/components/Pip.astro`, its chat UI in `src/components/Guide.astro` and the presentation in `src/styles/guide.css`.
- Replace `public/Darshan-Shah-Resume.pdf` when the original résumé changes. Update `person.resume` in `src/content.ts` if the file name changes.
- Edit `src/components/ProjectLab.astro` and `src/scripts/demo.ts` for the case-study calculators.

- In `src/content.ts`, set `person.available` to show or hide the hiring status and change the label between “Hire me” and “Contact”. Edit `person.availability` for the closing line, `services` for the offerings in the film and Quick view, `timeline` for dates and responsibilities, and `projects` for links and full case studies. The opening, contact, profile and project pages share this data.
- In `src/pages/index.astro`, edit the chapter headings and illustrative voice-note example. Keep project identities inside the work chapter. Direct links and Quick view are deliberate shortcuts.
- Edit each project’s `teaser` and `previewSteps` in `src/content.ts` for the short caption, button labels and accessible summaries. The film uses `src/components/Preview.astro` for the sample interfaces, `src/styles/work.css` for responsive sizing and `src/scripts/previews.ts` for the animated states. Keep amounts and scores consistent with the sample data. No live data or microphone is used.
- In `src/scripts/score.ts`, each row in `previews` holds the three scroll positions for one project. Keep each position outside the gallery transitions. The first position is also the landing point for the numbered index. A direct link such as [Work](http://127.0.0.1:4322/?work=0) opens Traxpend. Replace 0 with 1, 2 or 3 to select the others.
- Edit `src/components/Case.astro`, `src/components/Mock.astro` and `src/scripts/demo.ts` for the four interactive examples. Each uses local sample data.
- Edit `src/styles/base.css` for type and colors and `src/styles/film.css` for spacing, portrait layout and track length. The native track uses 10 viewport heights of travel on desktop and 12 in portrait.
- In `src/scripts/score.ts`, `starts` are chapter boundaries, `seeks` are readable landing positions, `cuts` divide the individual scenes and `rests` are their reading positions. Values are percentages. Keep the scene order and array lengths synchronized. Edit `valleyPose` in the same file to tune the pan, zoom and horizon. Its portrait crop matches the 178% width and −4% starting offset in the CSS. Keep the image edges outside the viewport when changing those values. Set transition lengths in `transitionSpan`. Adjust the stagger of the columns, gallery transitions and example timing in `src/scripts/film.ts`. Keep all motion a function of scroll position.
- In `src/scripts/flight.ts`, adjust the five formation offsets and wing phases in `flock`, and the speed and height of their arc in `initValley`. The mountains use 64% of the foreground horizontal travel. The camera and birds settle at the end of the story. The built-in image generator created the original illustration and its layers using [these prompts](review/art-direction.txt). Quick view and the printable résumé share `src/assets/darshan-shah.png`. Replace this square portrait and rebuild to regenerate the responsive WebP images. The animation uses `public/hills.webp` and transparent `public/pines.webp`.
- Edit `src/components/Services.astro` and `src/components/Sheets.astro` for the ink illustrations. Match the three service positions to the drawing order. Edit `src/scripts/illustrations.ts` to tune the wipe, sound wave, paper reveal, API layers and timeline. To refresh the social cover after changing the opening, run `mkdir -p tmp && node tests/assets.mjs` against the local dev server.

## Verification

Run the following with Google Chrome installed. Run the tests while the preview server is active.

```sh
npm run check
npm run build
npm run preview -- --host 127.0.0.1 --port 4322
npm test
FULL=1 npm test
node tests/touch.mjs
node tests/guide.mjs
node tests/build.mjs
node tests/record.mjs --tools
node tests/work-access.mjs
node tests/measure.mjs
node tests/measure.mjs --work
```

Tests use Playwright Core with the Chrome channel. The optional full run saves chapter and transition screenshots in `tmp/results`. Use `URL` to override the preview address or `DIR` for screenshot output. The measurement script samples 360 animation frames while scrolling the local production preview in headless Chrome. This is a synthetic local run. To export the full scroll and opening preview videos with FFmpeg installed, run `node tests/record.mjs`. Use `node tests/record.mjs --work` for the 18-second gallery walkthrough. The videos are outside the public site and do not load in the browser.

## Vercel

When ready to publish, import this repository in Vercel, choose Astro, use Node 24, run `npm run build` and serve `dist`. Set `SITE_URL` to the full public origin including https before the public build. The fallback is Vercel’s project production URL and then localhost. Check the preview, project links, metadata, `/sitemap-index.xml` and printable résumé before promoting a deployment. No server adapter or secrets are needed.

## Review notes

[Previous opening](review/previous/1440x900-00000-introduction.jpg) · [Current opening](review/after/1440x900-00000-introduction.jpg) · [Previous interests](review/previous/1440x900-00015-generative.jpg) · [Services](review/after/1440x900-00015-generative.jpg) · [Phone](review/after/390x844-00019-automation.jpg)

[Previous project frame](review/previous/1440x900-074.5-traxpend.jpg) · [Expense split](review/after/1440x900-00075-split.jpg) · [Revenue chart](review/after/1440x900-00082-reported.jpg) · [Assessment](review/after/1440x900-087.5-submitted.jpg) · [Chat](review/after/1440x900-91.25-sent.jpg)

The gallery now demonstrates four app workflows as you scroll. You can also tap the phone, chart, assessment topics and send arrow. The buttons under each drawing give keyboard users access to each state. Explore project opens the full case study. Returning to the gallery restores the scroll position.

The earlier landscape moved as one painting. The foreground now travels faster than the ridges and each bird has its own bank and wingbeat. Service illustrations replace the list of interests. The header offers direct access to Services, Tools, Work and Hire me. Smaller screens keep Quick view, email and the résumé in Chapters. Project names remain behind the gallery threshold unless a visitor uses a shortcut.

The production build produced seven HTML pages. Astro checks and Chrome tests covered the pinned stage, native wheel and keyboard input, chapters, service shortcuts, hiring links, project access and restoration, all four demos, browser Back, Escape, direct links, reduced motion, JavaScript disabled, WebGL disabled, reload and resize. Viewports were 1440 × 900, 1280 × 720, 390 × 844, 360 × 800 and 844 × 390. Additional visual checks covered 320 × 568 and 375 × 667. The extended screenshot run samples the transitions at 25%, 50% and 75%.

The guide suite checks chat, keyboard dismissal, case-study calculators, direct project links and byte-for-byte PDF downloads at 1440 × 900, 390 × 844, 320 × 568 and 844 × 390.

The test compares the foreground, distant hills, bird positions and wing shapes before and after reversing. Freeze comparisons matched exactly. Visible transforms and opacity matched on return. Isolated pixels in Chrome varied by up to seven color levels on a return to the same frame. A Chrome touch emulation run at 390 × 844 checked a short swipe, pause, reverse swipe and opening and closing a project.

Two local 360-frame scroll tests in headless Chrome 159 at 1440 × 900 covered the full film and the gallery alone. Each measured 60 animation callbacks per second, a 16.8 ms 95th-percentile interval, zero intervals above 33.4 ms and zero cumulative layout shift. No physical-device test, public hosting or field measurement was performed.
