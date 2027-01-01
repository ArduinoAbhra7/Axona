# Axona

A distraction-free, dark-mode study workspace built by a Class 10 student who wanted one calm place to plan, focus, and revise without juggling 14 open tabs or dealing with popup ads.

- **Live App:** https://axona-as.vercel.app
- **Instant Demo (No Login Needed):** https://axona-as.vercel.app/demo

![Axona Landing Page](docs/landing.png)

## Why I Built This

While studying for exams, I kept bouncing between a Pomodoro website, messy PDF syllabus checklists, a notes app, and AI tabs—most of them slow or packed with ads. I built Axona to bring session tracking, syllabus mastery, spaced repetition, and step-by-step doubt solving into one fast, privacy-first workspace.

## Core Features

- **Smart Study Insights (`src/utils/studyInsights.ts`):** Analyzes your focus logs to calculate weekly study hours, week-over-week percentage change, active streaks, subject-wise time bars, your least-studied subject, and a quick next-step study tip.
- **Multi-Board Syllabus Tracker:** Tracks chapter progress and confidence ratings across Classes 9–12 for CBSE, WBBSE, ICSE, Cambridge CIE, and IB.
- **Oracle Doubt Solver & Mentor:** Breaks down math and science questions step by step with clean Markdown and formatted equations.
- **Focus Timer & Cloud Study Diary:** Supports Pomodoro and Deep Work intervals alongside daily reflection logs synced to Firestore.
- **AI Revision & Flashcards:** Generates concise revision notes, Olympiad practice prompts, and spaced-repetition flashcards.
- **Zero-Login Demo Mode (`/demo`):** Preloaded with realistic multi-week sample data (currently configured with a Class 12 science profile) so anyone can test every chart and tool right away without creating an account.

## Engineering Challenges & Bug Fixes

- **Securing Exposed API Keys:** An early key was accidentally committed to client-side code and revoked. I moved all AI requests behind a serverless proxy (`api/ai.ts`) using `GEMINI_API_KEY` and `GROQ_API_KEY` so zero credentials ever reach the browser.
- **Replacing Retired Models & Silent Failures:** When `llama-3.1-8b-instant` was retired, requests failed quietly. I migrated the fallback pipeline to `qwen/qwen3.8-27b` and wired clear error messages into the UI so users know right away if a request fails.
- **Eliminating Lag & Auto-Scroll Jumps:** The heavy Three.js/WebGL background canvas and background `scrollIntoView()` calls caused frame drops and forced pages to jump to the bottom. Removing the Three.js background from the app (`ThreeCanvas.tsx` is now pure CSS) shrank the initial gzipped JS bundle by roughly 65% (from ~662 kB down to ~233 kB), and adding route-level lazy loading plus container-scoped scrolling made navigation smooth.
- **Fixing Broken Math Formatting:** Naive regex replacements for `\le` accidentally matched the start of `\left(`, turning formulas into `≤ft(`, while inline `$$...$$` blocks swallowed nearby Markdown headings. Fixed using strict regex word boundaries and block-level preprocessing in `MarkdownText.tsx`.
- **100% Ad-Free Cleanup:** Removed all banner components, `public/ads.txt`, third-party AdSense/Adsterra scripts, and ad-crawler rules from `robots.txt`.

## AI Usage & Transparency Declaration

In the spirit of transparent building for Hack Club Voyage, here is how AI tools were used on this project:

- **Code Generation & Refactoring:** AI coding assistants generated most of the initial UI/component codebase and helped refactor parts of the app (such as moving API calls into `api/ai.ts` and cleaning up regex/scroll bugs).
- **My Role & Ownership:** I decided the product direction and features, manually tested live builds to catch bugs (like the dead Groq model, broken math rendering, and auto-scroll jumps), configured the Firebase and Vercel environment keys, worked through the analytics logic in `src/utils/studyInsights.ts`, and wrote this documentation and my devlogs myself.
- **In-App AI Features:** The live app uses Google Gemini (`gemini-2.5-flash`) as primary and Groq (`qwen/qwen3.8-27b`) as fallback on the backend to power doubt solving, study recommendations, and flashcard generation.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite 5, Tailwind CSS, Styled-Components
- **Backend & Database:** Firebase (Authentication & Cloud Firestore), Vercel Serverless Functions (`api/ai.ts`)
- **AI Providers:** Google Gemini API & Groq Cloud

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables:

Copy [`.env.example`](.env.example) to `.env` and fill in your server-side AI keys (`GEMINI_API_KEY`, `GROQ_API_KEY`) along with your Firebase configuration (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`).

3. Run locally or build for production:

```bash
npm run dev
```

```bash
npm run build
```

## Project History

- **Nov 3, 2026:** Initial prototype started for Hack Club Stardance (left unshipped).
- **Nov 20, 2026:** Migrated AI integration to Gemini, fixed auto-scroll jumps, and overhauled the dark theme.
- **Dec 21–22, 2026:** Major rebuild for Hack Club Voyage—secured keys via `/api/ai`, removed Three.js lag and all ads, fixed math rendering, and built `/demo`.
- **Jan 1, 2027:** Added Smart Study Session Insights (`studyInsights.ts` + `Dashboard.tsx`) with multi-week comparison logs.

## Author & License

Built by Abhranil Sen (`@ArduinoAbhra7`) for Hack Club Voyage.  
Licensed under the [MIT License](LICENSE).
