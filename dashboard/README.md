# Portfolio Admin Dashboard

The dashboard requires the Node.js API server. From the repository root:

1. Install Node.js and npm if they are not already installed.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env`. Set unique `JWT_SECRET`, `JWT_REFRESH_SECRET`, and `ADMIN_PASSWORD` values, plus `GMAIL_USER` and a Google App Password in `GMAIL_APP_PASSWORD` (Google requires 2-Step Verification for App Passwords). Keep `.env` private and never commit it. Set `MONGO_URI` to your MongoDB instance if you are not using local MongoDB.
4. Start the server with `npm run dev`.
5. Open [http://localhost:5000/dashboard/](http://localhost:5000/dashboard/) and sign in with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` values from `.env`.

The server serves both the dashboard and its API. The contact form saves messages in the dashboard and emails them to `CONTACT_EMAIL_TO` (default: `aliaabdalla09zx@gmail.com`). Opening the HTML file directly or hosting it without a reachable API will prevent form submissions.

For a separately hosted static frontend, deploy this Node.js server on a backend host, set `CORS_ORIGIN` to the frontend origin, and set `window.PORTFOLIO_API_URL` to `https://your-backend-host/api` before `script.js` loads. A static-only deployment does not provide the API or send email by itself.

It includes:
- real-time overview cards
- recent activity feed
- latest messages panel
- project and skill management
- analytics and realtime updates
