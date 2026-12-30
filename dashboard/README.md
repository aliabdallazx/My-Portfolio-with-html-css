# Portfolio Admin Dashboard

The dashboard requires the Node.js API server. From the repository root:

1. Use Node.js 18.19 or newer and npm.
2. Install the locked dependencies with `npm ci`.
3. Copy `.env.example` to `.env`, then set unique `JWT_SECRET`, `JWT_REFRESH_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` values. The server refuses to start without admin credentials. Keep `.env` private and never commit it.
4. Set `MONGO_URI` to a MongoDB instance if you are not using local MongoDB. When no database is available, development uses an in-memory MongoDB; its data is cleared when the server stops.
5. Add an OpenAI API key as `OPENAI_API_KEY` in `.env`. Create a key in the OpenAI dashboard and keep it server-side; never put it in frontend code. `OPENAI_MODEL` defaults to `gpt-4o-mini`. The public chat endpoint is limited to 12 requests per IP per 15 minutes by default; override with `AI_CHAT_RATE_LIMIT_MAX` if needed.
6. Start the server with `npm start` (or `npm run dev` when nodemon is installed).
7. Open [http://localhost:5000/dashboard/](http://localhost:5000/dashboard/) and sign in with the credentials configured in `.env`.

The server serves both the book portfolio and dashboard API. On an empty database, the existing projects and skills are seeded once so the dashboard and portfolio share editable content. Dashboard project and skill changes appear in an open portfolio tab immediately and are also loaded on page focus. The contact form saves messages to the dashboard; email notifications require `GMAIL_USER` and a Google App Password in `GMAIL_APP_PASSWORD`. Without mail configuration, the form reports that the message was saved but email notification is unavailable.

For a separately hosted static frontend, deploy this Node.js server on a backend host, set `CORS_ORIGIN` to the frontend origin, and set `window.PORTFOLIO_API_URL` to `https://your-backend-host/api` before `script.js` loads. A static-only deployment does not provide the API or send email by itself.

The portfolio chat streams responses from `POST /api/assistant/chat`. Project and skill knowledge is loaded from the same MongoDB collections used by the portfolio and dashboard on every request. Profile, experience milestones, education, and services are organized in `src/data/portfolioKnowledge.js`; update those facts there without changing the assistant logic. Existing About-section values are included when present. Common portfolio questions about services, business websites, skills, projects, and Ali's profile have local data-backed replies, so those remain available if OpenAI is out of quota. General-purpose questions, including programming help, still require a reachable OpenAI account with available API credits.

It includes:
- real-time overview cards
- recent activity feed
- latest messages panel
- project and skill management
- a private job-search panel with official Rwanda and LinkedIn search links and editable, portfolio-based application drafts; it does not submit applications or send your CV
- seven-day traffic chart built from recorded portfolio visits and page views
- analytics, project engagement, and realtime updates
