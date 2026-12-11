# Movie Night

A responsive movie-search app built with Next.js, React, TypeScript and Tailwind CSS. Uses TMDB data.

## Getting started

1. Install Node.js 20.9 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add your own TMDB **API Read Access Token** as `TMDB_ACCESS_TOKEN`, or use a TMDB v3 API key as `TMDB_API_KEY`. Never commit `.env.local`.
5. Run `npm run dev` and open http://localhost:3000.

For Vercel, add the same environment variable under Project Settings → Environment Variables, then redeploy. Older `TMDB_API_KEY` values are supported as a migration fallback on the server, but you should remove the public-prefixed variable and use a server-only name.

## Features

- Debounced movie search with request cancellation and pagination.
- Responsive two-column mobile grid, release years and missing-poster fallback.
- Accessible movie-detail dialog showing overview, genres, runtime and TMDB rating.
- Clear empty, loading, error and no-results states.
- Keyboard focus states, escape-to-close and reduced-motion support.
- TMDB requests through server routes rather than exposing API credentials in the browser.

## Code guide

- `app/page.tsx`: React search interface, movie grid and details dialog.
- `app/api/movies/search/route.ts`: validates search inputs and forwards search requests.
- `app/api/movies/[id]/route.ts`: fetches a movie's details.
- `lib/tmdb.ts`: server-only TMDB connection and error handling.
- `app/types.ts`: TypeScript data shapes.

## Quality checks

Run `npm run lint`, `npx tsc --noEmit`, and `npm run build` before deploying. Also test search, paging, keyboard controls, slow connections, empty results, and movie details in a browser.

## TMDB notice

This product uses the TMDB API but is not endorsed or certified by TMDB. Movie data: https://www.themoviedb.org/ . Check TMDB's current attribution and branding requirements before publishing.
