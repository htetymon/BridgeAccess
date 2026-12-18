# AI Logs

This file is a short record of how AI helped build BridgeAccess. Each entry says what we asked for and what came out of it.

AI was used in two ways:

- **To build the project:** an AI coding assistant helped plan, write, fix and review code.
- **Inside the app:** Google Gemini turns links into learning packages. It runs on the server only.

## Log

### 11–12 Nov 2026: Project setup

- We asked AI to set up the Spring Boot server. It made the base structure and common code.
- We asked for a way to know each user without sign-up. AI added a device ID filter.
- AI wrote the first read endpoints and some sample packages.
- AI set up the React app with routes, navigation and PWA support.

### 13 Nov 2026: App basics and safe link reading

- AI added the device ID, the API client and the onboarding pages.
- AI made the local database (Dexie) for offline use.
- AI built the Explore screen and the create endpoints.
- We asked for safe link reading. AI added SSRF protection, so the server only reads public web pages.

### 14 Nov 2026: Gemini package maker

- AI wrote the Gemini call that turns an article or video into a lesson, key ideas and a quiz.
- AI added checks on Gemini's answer, with retry if the answer is bad.
- AI added a detector for stuck jobs.
- AI built the Contribute screen, the text and video forms and the image picker.

### 15 Nov 2026: Offline learning

- AI made the download manifest and the download manager.
- AI built the Home, Learn, package and quiz screens, plus answer review.
- AI added the sync endpoint and a service worker for offline use.
- AI wrote integration tests and helped harden the code.
- We fixed a stuck download problem with AI's help.

### 16 Nov 2026: Built-in packages and fixes

- AI added built-in packages and lesson details.
- AI helped fix the YouTube link problem, the quiz navigation and the package card layout.

### 23 Nov – 5 Dec 2026: Deployment

- AI wrote the Dockerfile and the Render settings.
- AI added a keep-alive task so the Supabase database does not sleep.
- AI connected the app to the live server and added dark mode.
- We fixed a Gemini API key problem with AI's help.

### 11–16 Dec 2026: Speed and layout

- AI helped make the Contribute page and slow pages load faster.
- AI fixed images that did not load and made tags consistent.
- AI made the layouts work on phones, tablets and computers.
- AI helped write the README.

### 18–19 Dec 2026: Final polish

- AI updated the theme and the Render plan.
- We asked AI to balance the quiz answers. It added a database change so the right answer is not always in the same place.
- AI made small final updates.

## How we checked AI's work

- We read and tested all AI code before we kept it.
- We ran the server and app tests after big changes.
- We never put API keys in the app. Gemini runs only on the server.
