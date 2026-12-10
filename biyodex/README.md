# BiyoDex

BiyoDex is a source-aware Philippine biodiversity research site built with Next.js App Router, React, and Neon PostgreSQL.

## Requirements

- Node.js 20.9 or newer
- npm
- A Neon PostgreSQL database with the BiyoDex schema and seeded records

## Run locally

```powershell
npm ci
Copy-Item .env.example .env.local
# Edit .env.local and set DATABASE_URL to the pooled Neon connection string.
npm run dev
```

Open `http://localhost:3000`. `DIRECT_URL` is not needed by the app; all runtime queries use Neon’s HTTPS driver and `DATABASE_URL`. Keep `.env.local` private and out of source control.

## Production build and server

```powershell
npm ci
npm run validate
npm start
```

The app requires the existing BiyoDex tables at runtime. This project has no migration runner and performs no schema changes. Configure `DATABASE_URL` in the hosting provider’s server-side environment settings for production and preview deployments. Do not prefix database credentials with `NEXT_PUBLIC_`.

Set `NEXT_PUBLIC_SITE_URL` to the production origin (for example, `https://biodex.example.org`) to produce canonical metadata and a sitemap. Vercel’s `VERCEL_URL` is used as a sitemap fallback. Preview deployments are marked `noindex`; `/admin` is excluded from indexing.

`GET /api/health` performs a read-only `SELECT 1`. It returns HTTP 200 when Neon is reachable and HTTP 503 when the database is missing or unavailable. It never returns connection details.

## Deployment notes

- Vercel: set the project root to the directory containing this `package.json`, set `DATABASE_URL` and `NEXT_PUBLIC_SITE_URL` in Project Settings, and deploy the `biyodex` directory if the repository root is its parent.
- Other Node hosts: use Node 20.9+, run `npm ci`, `npm run build`, then `npm start`. Keep the process behind the host’s HTTPS reverse proxy.
- Security headers and a restrictive Content Security Policy are configured in `next.config.ts`.
- Environment files are ignored by Git. `.env.example` contains placeholders only.

## Main routes

- `/` — Command Center
- `/biodex` and `/biodex/[slug]` — searchable species index and dossiers
- `/herbdex` and `/herbdex/[slug]` — medicinal plant collection and dossiers
- `/geoscan` — clickable Philippines regional map with separate database records and cultivation leads
- `/ecolab` — ecology, occurrence, taxonomy, and conservation coverage
- `/research` — dossier sources and review notes
- `/admin` — read-only scientific review queue and CSV occurrence preflight; it cannot alter the database
- `/api/health` — deployment and Neon connectivity check

## Data, evidence, and launch limits

- The site currently covers ten plant profiles. Source-document “verified” labels are not treated as BiyoDex verification.
- Candidate cultivation leads remain marked as needing verification. GeoScan shows regions only; it does not display their locality details.
- Three Wikimedia Commons images are included locally per plant. Creator, license, and source page are displayed in each gallery. To refresh the image set, review `src/features/herbdex/plant-images.json` and run `npm run pin-images` (requires network access). Image matches and taxonomic conflicts still require scientific review.
- Habitat and geological fields show missing coverage explicitly; the app does not infer elevation, substrate, or ecoregion from a farm lead.
- The Admin area is read-only because authenticated reviewer accounts and audit logging are not implemented. The CSV tool validates a local preview only; it does not import rows.
- The source and locality records remain incomplete. No conservation status or geological substrate has been independently reviewed for the ten profiles.
- The original Excel and Word source files are not redistributed by this site.

Before accepting public research edits, add authentication, role checks, server-side write validation, and durable review history. Review the pinned photos and scientific sources, configure the production domain and Neon environment variable, then verify `/api/health` after deployment.
