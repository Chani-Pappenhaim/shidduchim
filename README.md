This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Cloudflare Workers

Every push to `main` deploys the site through Cloudflare Workers Builds, so only finished, ready work goes to `main`. The build settings in the Cloudflare dashboard are:

- Build command: `npx opennextjs-cloudflare build`
- Deploy command: `npm run release` (applies pending D1 migrations, then deploys the worker)
- Builds for non-production branches: off, since a preview would share the production database

Migrations run before the new code goes live, so each one must only add tables or columns. Removing something takes two releases: first code that no longer uses it, then the migration that drops it.

`npm run deploy` does the same build and release from a local machine. The daily job (`/api/cron/daily`) runs from the cron trigger in `wrangler.jsonc`.

To try the built worker and its daily job locally, put `SESSION_SECRET`, `ENCRYPTION_KEY`, `CRON_SECRET` and `APP_URL=http://localhost:8787` in `.dev.vars`, then:

```bash
npx opennextjs-cloudflare build
npx wrangler dev --test-scheduled
curl "http://127.0.0.1:8787/__scheduled?cron=0+4+*+*+*"
```

### Checks before a release

GitHub Actions (`.github/workflows/ci.yml`) runs on every push to `develop` and `main`: types, lint, unit tests, migrations and database tests, then the same install and build as Cloudflare, the bundle size limit and a smoke test of the built worker. Merge `develop` into `main` only when they pass.

After changing dependencies, `npm run check:install` tells whether the lock file also works with the npm version Cloudflare uses.

### Windows: build from a path without Hebrew letters

On Node 22, `fs.cpSync` copies nothing, without an error, into a folder whose path has non-ASCII letters. The OpenNext build then fails with `ENOENT ... open-next.config.edge.mjs`. Map the parent folder to a drive letter and build from there (not from the drive root, where TypeScript finds no files):

```powershell
subst W: "<the folder that holds the project>"
cd W:\ksharim
```
