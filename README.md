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

`npm run deploy` builds the app with OpenNext and deploys it. The daily job (`/api/cron/daily`) runs from the cron trigger in `wrangler.jsonc`.

To try the built worker and its daily job locally, put `SESSION_SECRET`, `ENCRYPTION_KEY`, `CRON_SECRET` and `APP_URL=http://localhost:8787` in `.dev.vars`, then:

```bash
npx opennextjs-cloudflare build
npx wrangler dev --test-scheduled
curl "http://127.0.0.1:8787/__scheduled?cron=0+4+*+*+*"
```

### Windows: build from a path without Hebrew letters

On Node 22, `fs.cpSync` copies nothing, without an error, into a folder whose path has non-ASCII letters. The OpenNext build then fails with `ENOENT ... open-next.config.edge.mjs`. Map the parent folder to a drive letter and build from there (not from the drive root, where TypeScript finds no files):

```powershell
subst W: "<the folder that holds the project>"
cd W:\ksharim
```
