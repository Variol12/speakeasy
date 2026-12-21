# SpeakEasy

**Aprann Anglè Avèk Konfyans.**

A responsive English-learning platform with a guided curriculum, student portal, community messaging, subscriptions, and shared web/mobile runtime.

## Included
- Five learning stages: Starter, Beginner, Intermediate, Upper-intermediate and Advanced
- Guided lessons, explanations in Haitian Creole, English examples and quizzes
- Student dashboard, lesson progression and learning tools
- Cloudflare Worker API for student registration, sign-in, sessions and progress synchronization
- Cloudflare D1 schema and initial migration
- AI English Tutor API through Cloudflare Workers AI

## Cloudflare deployment

The project uses Cloudflare Workers with static assets. The Worker serves the website and handles the `/api/*` routes.

### Required D1 setup (one-time)
1. In the Cloudflare dashboard, open **Workers & Pages → D1 SQL Database**.
2. Create a database named **speakeasy-db**.
3. Open the database's **Console** and run the complete one-time SQL in `schema.sql`. This consolidated file includes the current student, community, teacher-message, AI-usage, notification, payment, subscription, and announcement tables. Do not run it together with the individual migrations.
4. Copy the database UUID shown in the D1 database overview.
5. Add this binding to `wrangler.jsonc`, replacing the UUID with the real one:
   ```json
   "d1_databases": [
     {
       "binding": "DB",
       "database_name": "speakeasy-db",
       "database_id": "PASTE_REAL_D1_DATABASE_ID_HERE"
     }
   ]
   ```
   Place the property at the top level beside `assets` and `ai`.
6. Commit the updated `wrangler.jsonc` and deploy the Worker.

Until the D1 database is created, its schema is applied and the `DB` binding is configured, registration and sign-in return a setup message. The site should not be treated as production-ready before this setup and live testing are complete.

## Student accounts and data
- Passwords are hashed on the server using PBKDF2-SHA-256 with a unique random salt.
- Sessions use random tokens in Secure, HttpOnly, SameSite=Lax cookies; only token hashes are stored in D1.
- Student learning progress is stored in D1 and synchronized across browsers after sign-in.
- The browser keeps a local working copy for responsiveness; the server is the cross-device source of truth.
- The current API has basic per-isolate IP throttling. Before a large public launch, add durable rate limiting, email verification, password reset, monitoring, backups and privacy/retention policies.
- Existing browser-only demo accounts do not automatically become server accounts. Students must create a new account. Local progress is imported on the first successful account session if no cloud progress exists.

## Admin access
Admin access is currently restricted to one existing server-side email allowlist; there is no multi-admin role-management interface. Keep that account protected and add verified-email/managed-role provisioning before inviting additional administrators.

## AI English Tutor
The tutor API uses the Cloudflare Workers AI binding and model `@cf/meta/llama-3.2-3b-instruct`. The `AI` binding remains configured in `wrangler.jsonc`. AI usage and Cloudflare plan limits apply.

## Production limitations
This is an evolving application. Complete the D1 setup and test account creation, login, logout, session expiry and cross-device progress before inviting real students. Add account recovery, email verification, durable rate limiting, security monitoring and backups before a broad public launch.
