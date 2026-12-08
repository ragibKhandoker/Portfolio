# Ragib Ahsan · Portfolio

Personal portfolio of Khandoker Md. Ragib Ahsan: data science, machine learning and full-stack projects, certifications and research.

**Live site: [ragib-portfolio-six.vercel.app](https://ragib-portfolio-six.vercel.app)** · API: [ragib-portfolio-api.onrender.com](https://ragib-portfolio-api.onrender.com/api/health)

- **Frontend:** Next.js 15, React 19, TypeScript (`frontend/`)
- **Backend:** Node.js and Express REST API (`backend/`)
- **Database:** Supabase (PostgreSQL). Without Supabase configured, the backend falls back to the local JSON files in `backend/src/data/`.

## Lighthouse

Scores from Google Lighthouse 12, run against the live site (https://ragib-portfolio-six.vercel.app). The mobile score varies a little between runs (about 90 to 95); the screenshot shows a typical run.

**Mobile**

![Lighthouse mobile scores: Performance 92, Accessibility 100, Best Practices 100, SEO 100](docs/lighthouse/lighthouse-mobile.png)

**Desktop**

![Lighthouse desktop scores: Performance 100, Accessibility 100, Best Practices 100, SEO 100](docs/lighthouse/lighthouse-desktop.png)

The intro preloader and the animated background effects are kept as part of the site's look. To keep them fast, sections below the first screen are only laid out and painted as they come near the screen, React hydrates the page section by section, and the mono font loads after the page appears.

## Run locally

Requires Node.js 20 or newer.

**Backend** (http://localhost:5001)

```bash
cd backend
npm install
cp .env.example .env   # set PORT=5001 and CORS_ORIGIN=http://localhost:3000; Supabase keys are optional
npm run dev
```

**Frontend** (http://localhost:3000)

```bash
cd frontend
npm install
cp .env.local.example .env.local   # NEXT_PUBLIC_API_BASE_URL=http://localhost:5001/api
npm run dev
```

## Deployment

| Part | Host | Live URL |
| --- | --- | --- |
| Frontend | Vercel | https://ragib-portfolio-six.vercel.app |
| Backend | Render (free plan) | https://ragib-portfolio-api.onrender.com/api/health |
| Database | Supabase | |

**Backend on Render.** [`render.yaml`](render.yaml) describes the service: Render dashboard → **New → Blueprint** → pick this repo, then fill in the secret values it asks for (the same ones as `backend/.env`). Pushes to `main` redeploy it. Check `/api/health` afterwards: it should return `"success": true`.

**Frontend on Vercel.** Import the repo with **Root Directory** `frontend`, and set `NEXT_PUBLIC_API_BASE_URL` to the backend URL plus `/api` (`https://ragib-portfolio-api.onrender.com/api`). Then set the backend's `CORS_ORIGIN` to the Vercel URL.

**Email notifications.** Render's free plan blocks the SMTP ports, so Gmail SMTP times out there (`ETIMEDOUT` in the log). On Render, set `RESEND_API_KEY` (from resend.com) and set `CONTACT_RECEIVER_EMAIL` to the email the Resend account was created with. The backend then sends over HTTPS, and Gmail SMTP is only used locally. Contact messages are saved to the database either way.

The free Render plan sleeps after 15 minutes without traffic, so the first request after that takes 30 to 50 seconds.

## Project structure

```
backend/
  src/            Express server, routes and data access
  src/data/       Local JSON data (used when Supabase is not configured)
  supabase/       Database schema and seed data
frontend/
  app/            Next.js app (page, layout, styles)
  public/         Project screenshots, certificates and profile photo
docs/lighthouse/  Lighthouse score screenshots used in this README
```
