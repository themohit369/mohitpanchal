# Mohit Panchal — Portfolio

Personal portfolio website of Mohit Panchal, UI/UX Designer and Product Designer based in Udaipur, Rajasthan, India.

Live: https://mohitpanchal.vercel.app

## Tech stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS 4
- Express (custom dev/production server with SSR prerendering)

## Run locally

Prerequisites: Node.js

1. Install dependencies:

   ```
   npm install
   ```

2. (Optional) Copy `.env.example` to `.env.local` and set values if you need the analytics dashboard password.

3. Start the dev server:

   ```
   npm run dev
   ```

   The site runs at http://localhost:3000

## Build

```
npm run build
```

This builds the client bundle, server-renders the pages, and writes static HTML for all routes into `dist/`.

## Project structure

- `src/pages/` — Home, Work, About, and case study pages
- `src/components/` — shared UI components
- `src/data/site.ts` — all site content (projects, experience, testimonials, copy)
- `src/hooks/` — preferences, sound, and theme hooks
- `server.ts` — Express server (dev middleware, analytics API, production static serving)
- `public/` — images and static assets

## Contact

- Email: mohitp846@gmail.com
- LinkedIn: https://www.linkedin.com/in/mohitpanchal
- Dribbble: https://dribbble.com/mohitpanchal
- Contra: https://contra.com/mohitpanchal
