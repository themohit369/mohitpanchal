# Mohit Panchal portfolio

Plain HTML, CSS and JavaScript modules with three.js. No build step.

- `public` is the website. All words, projects and links are in `public/js/data.js`, pictures in `public/img` (l large, m phone, s small).
- `api/media.js` serves pictures uploaded in the dashboard.
- Run it: `npx serve public`, then open the address it shows.
- Every push to `main` goes live on Vercel.
- Dashboard: five quick clicks on the name in the corner, or `/#dashboard`, then sign in with the owner's Google account. Changes are kept in Firebase (`site_v3`, `site_media`), who may write is set in `firestore-additions.rules`.
- After changing `data.js`, change the plain text for search engines in the `.html` files too if it matters.
- The Next.js site that stood here before is in the branch `backup-nextjs-2026-12-29`.
