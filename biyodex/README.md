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

- **Recommended: Vercel.** This is a dynamic Next.js application: species pages, search, admin routes, and the health endpoint need a running Next.js server and a server-side Neon connection. Connect the Git repository to Vercel and set the project root to the directory containing this `package.json`.
- Set these values in Vercel Project Settings → Environment Variables for Production and Preview: `DATABASE_URL` (Neon pooled URL), `NEXT_PUBLIC_SITE_URL` (production canonical URL), and `ADMIN_SESSION_SECRET` (unique random secret). Keep credentials server-only; never use a `NEXT_PUBLIC_` prefix for secrets. Set the production site URL only for the Production environment. Configure and verify `/api/health` after deployment.
- If the repository is one level above this application, set the Vercel Root Directory to `biyodex`; otherwise use `./`. Build command: `npm run build`. Install command: `npm ci`. Output directory: let Vercel detect Next.js.
- **InfinityFree free hosting is not suitable for this full application.** Its free hosting does not run Node.js server applications, so the dynamic Next.js pages and Neon-backed API routes would not work there. Use Vercel for the app. If you own or register a domain elsewhere, add it to the Vercel project, then set the exact A/CNAME records Vercel displays at the domain’s DNS provider; Vercel provisions HTTPS after DNS verification. See [Vercel domain setup](https://vercel.com/docs/domains/set-up-custom-domain) and [InfinityFree Node.js support](https://forum.infinityfree.com/t/does-infinityfree-support-next-js/116346).
- For another Node host, use Node 20.9+, run `npm ci`, `npm run build`, then `npm start` behind HTTPS. Preserve the same server-side environment variables.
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

- The database currently contains 20 plant records and 5 animal records; HerbDex filters to the ten DOH-endorsed medicinal plant profiles. BioDex includes the broader species index.
- The medicinal dossier groups uses, source-described preparation steps, safety notes, database claims, and citations together. PITAHC instructions are clearly identified as source-specific educational guidance, not personal treatment instructions. A link is not treated as proof that an entire claim has been independently verified.
- GeoScan cultivation leads are explicitly shown as citation-linked candidates or candidates without a citation link. These leads are not verified farm locations or confirmed current occurrences. GeoScan shows regions only; it does not display locality details.
- Three Wikimedia Commons images are included locally per plant. Creator, license, and source page are displayed in each gallery. To refresh the image set, review `src/features/herbdex/plant-images.json` and run `npm run pin-images` (requires network access). Image matches and taxonomic conflicts still require scientific review.
- Habitat and geological fields show missing coverage explicitly; the app does not infer elevation, substrate, or ecoregion from a farm lead.
- The Admin area is read-only because authenticated reviewer accounts and audit logging are not implemented. The CSV tool validates a local preview only; it does not import rows.
- Source and locality records remain incomplete. Environmental values display as not recorded when the database has no species-level value. Review states are shown from linked records; a citation URL and a verified review decision are distinct.
- The original Excel and Word source files are not redistributed by this site.

Before launch, review the project’s authentication and write permissions, verify production secrets and Neon connectivity, connect the Git repository in Vercel, then check `/api/health`, the public species routes, and the admin sign-in after deployment. Add and verify the production domain in Vercel only after the deployment is healthy.
