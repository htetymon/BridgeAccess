# BridgeAccess

**Learn more. Use less. Learn anywhere.**

BridgeAccess is a web app for people with slow or no internet. It turns online articles and YouTube videos into small learning packages. Each package has a short lesson, key ideas and a 5-question quiz. You download a package once, and then you can study it offline.

Read the full story in [PROJECT_STORY.md](PROJECT_STORY.md).

## Features

- **Explore:** find packages and download them.
- **Learn:** read lessons and take quizzes, even with no internet.
- **Contribute:** paste a link, and the AI (Google Gemini) makes a new package for everyone.
- No sign-up. Works on phones, tablets and computers, and can be installed like an app (PWA).

## Tech stack

| Part | Tools |
|---|---|
| App (`web/`) | React, TypeScript, Vite, PWA, IndexedDB (Dexie) |
| Server (root) | Spring Boot 4, Java 21 |
| Database | PostgreSQL on Supabase |
| AI | Google Gemini (server only) |
| Hosting | Render (server, Docker), Vercel (app) |

## Run it on your computer

You need **Java 21**, **Node.js** and a **PostgreSQL** database (for example, Supabase).

### 1. Set up the database

Run `bridgeaccess_schema_full.sql` on your database. Then run `bridgeaccess_migration_5_quiz_questions_category.sql` and `bridgeaccess_migration_6_balance_quiz_answers.sql`.

### 2. Start the server

Set these environment variables:

| Name | What it is |
|---|---|
| `SUPABASE_DB_URL` | Database JDBC URL |
| `SUPABASE_DB_USER` | Database user |
| `SUPABASE_DB_PASSWORD` | Database password |
| `GEMINI_API_KEY` | Google Gemini API key |
| `SUPABASE_URL` | Supabase project URL, for saving pictures (optional) |
| `SUPABASE_SECRET_KEY` | Supabase secret key, for saving pictures (optional) |

Then run:

```bash
./mvnw spring-boot:run
```

The server runs on `http://localhost:5000`.

### 3. Start the app

```bash
cd web
npm install
npm run dev
```

Open the link Vite shows (usually `http://localhost:5173`). The app sends `/api` calls to the server on port 5000.

## Tests

```bash
./mvnw test          # server
cd web && npm test   # app
```

## Docs

- [Product requirements](BridgeAccess_Product_Requirements_Document.md)
- [API documentation](BridgeAccess_API_Documentation.md)
- [AI logs](AI_LOGS.md)
- [UI design](BridgeAccessUI.pdf)
