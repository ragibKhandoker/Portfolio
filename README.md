# Ragib Ahsan · Portfolio

Personal portfolio of Khandoker Md. Ragib Ahsan: data science, machine learning and full-stack projects, certifications and research.

- **Frontend:** Next.js 15, React 19, TypeScript (`frontend/`)
- **Backend:** Node.js and Express REST API (`backend/`)
- **Database:** Supabase (PostgreSQL). Without Supabase configured, the backend falls back to the local JSON files in `backend/src/data/`.

## Lighthouse

Scores from Google Lighthouse 12, run against a production build (`next build` + `next start`).

**Mobile**

![Lighthouse mobile scores: Performance 52, Accessibility 100, Best Practices 100, SEO 100](docs/lighthouse/lighthouse-mobile.png)

**Desktop**

![Lighthouse desktop scores: Performance 63, Accessibility 100, Best Practices 100, SEO 100](docs/lighthouse/lighthouse-desktop.png)

The Performance score is lower by design. The intro preloader and the animated background effects are kept as part of the site's look.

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
