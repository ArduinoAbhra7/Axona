Axona

A distraction-free, dark-mode study workspace built by a Class 10 student who wanted a single calm place to plan, focus, and revise without juggling 14 browser tabs or dealing with popup ads.
• Live App: https://axona-as.vercel.app
• Instant Demo (No Login Needed): https://axona-as.vercel.app/demo

Why I Built This

While studying for school exams and competitive prep, I kept bouncing between a Pomodoro website, messy PDF syllabus checklists, a notes app, and AI tabs—most of them slow or packed with ads. I built Axona to bring session tracking, syllabus mastery, spaced repetition, and step-by-step doubt solving into one fast, privacy-first workspace.

Core Features

• Smart Study Insights: Analyzes your focus logs to calculate weekly study hours, week-over-week percentage change, active streaks, subject-wise time bars, your least-studied subject, and a quick next-step study tip.
• Multi-Board Syllabus Tracker: Tracks chapter progress and confidence ratings across Classes 9–12 for CBSE, WBBSE, ICSE, Cambridge CIE, and IB.
• Oracle Doubt Solver & Mentor: Breaks down math and science questions step by step with clean Markdown and formatted equations.
• Focus Timer & Cloud Study Diary: Supports Pomodoro and Deep Work intervals alongside daily reflection logs synced to Firestore.
• AI Revision & Flashcards: Generates concise revision notes, Olympiad practice prompts, and spaced-repetition flashcards.
• Zero-Login Demo Mode (/demo): Comes preloaded with realistic multi-week study logs and syllabus progress so anyone—including hackathon judges—can test every chart and tool immediately without creating an account.

Engineering Challenges & Bug Fixes

Building and shipping a full-stack app taught me a lot through real bugs I had to track down and solve:
• Securing Exposed API Keys: An early key was accidentally committed to client-side code and revoked. I moved all AI requests behind a serverless proxy (api/ai.ts) using GEMINI_API_KEY and GROQ_API_KEY so zero credentials ever reach the browser.
• Replacing Retired Models & Silent Failures: When an older Groq model (llama-3.1-8b-instant) was deprecated, requests failed quietly. I migrated the fallback pipeline to qwen/qwen3.8-27b and wired clear error messages into the UI so users know right away if a request fails.
• Eliminating Lag & Auto-Scroll Jumps: A heavy WebGL/Three.js background canvas and background scrollIntoView() calls caused frame drops and forced pages to jump to the bottom. Removing Three.js shrank the initial gzipped JS bundle by roughly 65% (from ~662 kB down to ~233 kB), and adding route-level lazy loading plus container-scoped scrolling made navigation smooth.
• Fixing Broken Math Formatting: Naive regex replacements for \le accidentally matched the start of \left(, turning formulas into ≤ft(, while inline $$...$$ blocks swallowed nearby Markdown headings. Fixed using strict regex word boundaries and block-level preprocessing in MarkdownText.tsx.
• 100% Ad-Free Cleanup: Removed all banner components, public/ads.txt, third-party AdSense/Adsterra scripts, and ad-crawler rules from robots.txt.

AI Usage & Transparency Declaration

In the spirit of honest building for Hack Club Voyage, here is exactly how AI tools were used during development:
• Architecture & Core Product Design: Conceived, designed, structured, and tested by me to solve my own exam-prep workflow.
• Debugging & Error Fixes: I used AI coding assistants as a pair-programming tool when diagnosing tricky edge cases—such as tracking down regex collisions in math rendering, fixing divide-by-zero and sorting bugs in weekly analytics, and refactoring frontend API calls into a secure Vercel serverless function.
• Feature Drafting & Boilerplate: AI was occasionally used to speed up repetitive UI boilerplate, draft initial helper logic for study analytics and flashcard formatting, and refine documentation—after which I reviewed, edited, and integrated the code into the project.
• In-App AI Features: The live app uses Google Gemini (gemini-2.5-flash) and Groq (qwen/qwen3.8-27b) on the backend to power doubt solving, study recommendations, and flashcard generation.

Tech Stack

• Frontend: React 18, TypeScript, Vite 5, Tailwind CSS, Styled-Components
• Backend & Database: Firebase (Authentication & Cloud Firestore), Vercel Serverless Functions
• AI Providers: Google Gemini API & Groq Cloud

Local Setup

1. Install dependencies:bash
npm install
Use code with caution.
2. Add environment variables:
Create a .env file in the root folder with your server-side AI keys (GEMINI_API_KEY, GROQ_API_KEY) and Firebase configuration (VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_STORAGE_BUCKET, VITE_FIREBASE_MESSAGING_SENDER_ID, VITE_FIREBASE_APP_ID).
3. Run locally or build for production:bash
npm run dev
npm run build
Use code with caution.

Author & License

Built by Abhranil Sen (@ArduinoAbhra7) for Hack Club Voyage.
Released under the MIT License—feel free to inspect the code, fork it, or build on top of it.
