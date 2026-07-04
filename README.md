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

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Production Deployment Notes

This app is designed to keep AI provider keys on the server. Do not add `OPENAI_API_KEY`,
`GOOGLE_GENAI_API_KEY`, `SUPABASE_KEY`, `DATABASE_URL`, or `DIRECT_URL` to any
`NEXT_PUBLIC_` variable.

### Environment Variables

Use `.env.local.example` as the source of truth for required deployment values.
Set production values in the hosting provider dashboard instead of committing
`.env` files.

Required for the frontend and API routes:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL`
- `SUPABASE_URL`
- `SUPABASE_KEY`
- `OPENAI_API_KEY`
- `GOOGLE_GENAI_API_KEY`

Required when running database tooling:

- `DATABASE_URL`
- `DIRECT_URL`

Optional:

- `FRONTEND_URL` for an additional approved CORS origin.
- `LANGCHAIN_*` values for LangSmith tracing.
- `WEBHOOK_SECRET` for webhook integrations.

### Recommended Free Hosting

- Frontend and Next.js API routes: Vercel.
- Database and auth: existing Supabase project.
- If backend work is split out later, Railway or Render free tiers are suitable,
  but the current app can deploy as a single Next.js project.

### Build Commands

```bash
npm install
npm run build
npm run start
```

Before sharing with recruiters, confirm that production environment variables
are configured in Vercel and that the Supabase storage bucket used by the app
matches the deployed database configuration.
