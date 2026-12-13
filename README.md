# Gist

Short, source-grounded summaries of topics and facts for curious people who don't have time for long articles.

- Real articles from open sources (Wikipedia, Wikimedia Commons, NASA)
- AI summarizes **only** the fetched source text
- Every summary shows its sources and license
- Guests can browse; login is only needed to save things
- Free-tier stack: Next.js (Vercel), Supabase, GitHub Actions, Gemini

## Setup

1. Create a free Supabase project and run `supabase/schema.sql` in the SQL Editor.
   For an existing project, also apply pending SQL files in `supabase/migrations/`.
2. Copy `.env.example` to `.env.local` and fill in the values.
3. Install and run:

```bash
npm install
npm run dev
```

Open http://localhost:3000. The feed is empty until summaries are published (see roadmap).

## Content quality test

Before building the batch pipeline, check that the free model produces good summaries:

```bash
export GEMINI_API_KEY="your-key"
export CONTACT_EMAIL="you@example.com"
npm run test:summaries
```

Then read the generated `results.md`.

## Roadmap

- [x] Project scaffold, schema, feed, summary page, search page
- [ ] Content test (run `npm run test:summaries`, review results)
- [ ] Daily batch pipeline (fetch, summarize, check, save as draft)
- [ ] Admin review page
- [ ] Guest interests (localStorage) and personalized feed
- [ ] Login (Supabase Auth, Google), bookmarks, likes
- [ ] Live search generation with daily caps
- [ ] Report button, usage monitoring
- [ ] Sources and licenses page, launch

## Licensing

Code: choose a license for this repo (not set yet). Summaries based on Wikipedia are CC BY-SA 4.0.
