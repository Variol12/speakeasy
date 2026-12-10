# SpeakEasy

**Aprann Anglais Avan Konfyans.**

A responsive English-learning platform template with a student portal, guided curriculum and administrator demo area.

## Included in this version

- Student sign-in and registration screens (browser-local demo accounts)
- Student dashboard with next lesson, level overview and completion indicators
- Five learning stages: Starter, Beginner, Intermediate, Upper-intermediate and Advanced
- 15 topic units and 75 structured lessons
- Lesson explanations, examples, practice prompts and multiple-choice knowledge checks
- Student profile and progress views
- Admin dashboard with a lesson-creation form and custom lesson management
- Responsive layout for desktop and mobile
- Original blue, lavender and white SpeakEasy visual direction

## Run / deploy

The project is a static site. Serve or deploy the repository root, keeping `index.html` and `curriculum.js` together. The current `wrangler.jsonc` is configured for Cloudflare static assets.

## Demo access

- Student: use **Create an account** on the sign-in screen. Demo accounts are stored in the current browser.
- Admin email: `admin@speakeasy.app`
- Admin password: `SpeakEasy2026!`

## Important production limitations

This is a functional frontend prototype, not a production-ready multi-user service. Authentication and demo learner records use browser local storage; they are not secure, cannot be shared across devices, and must not be used for real student data. Admin lesson additions are also stored locally in the current browser. A production release still needs a backend/database, secure authentication and role-based authorization, server-side lesson management, synchronized student progress, password recovery, and appropriate privacy/security controls.

The curriculum is a substantial starter course, not a claim to contain every possible English lesson. Audio recordings, speech recognition, teacher/student messaging, certificates, payments and live analytics are not connected yet.


## AI English Tutor

The student portal includes an AI Tutor interface under **Kominote ak sipò**. It supports question-and-answer help, conversation practice, grammar explanations, vocabulary learning and lesson help. Student-facing guidance is in Haitian Creole, while English is used for the learning examples and conversation practice.

The tutor API runs through `worker.js` and a Cloudflare Workers AI binding. The model is `@cf/meta/llama-3.2-3b-instruct`. Configure and deploy the project using the updated `wrangler.jsonc`; the AI binding must be available in the Cloudflare account. The browser never receives a provider API key.

**Usage and production notes:** Cloudflare currently includes 10,000 Workers AI Neurons per day on its Free plan. When that free allocation is exhausted, further AI requests fail on Free; usage beyond it requires the Workers Paid plan and is billed according to Cloudflare's pricing. The API has basic per-IP throttling and message-size limits, but the existing demo login is browser-local, not secure authentication. Before opening the tutor to a public student population, add real student authentication, durable rate limiting, monitoring and privacy controls. Chat history is currently kept only in the open browser session and is not saved to a database.

## Haitian Creole learning experience

The student-facing interface is being localized into Haitian Creole (Kreyòl ayisyen). The 75 core lesson explanations are presented in Haitian Creole, while lesson titles, English examples and quiz questions remain in English to support English-language learning. Student profile access is available from the avatar in the top-right corner of the dashboard; the separate profile shortcut card has been removed.
