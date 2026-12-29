# Mohit Panchal portfolio

Next.js, React and TypeScript.

## Run it

Needs Node.js 20.9 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000. To open the dashboard, click or tap the time at the top of any page five times quickly. The password is `0000`.

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/app` | Pages, sitemap, robots, search data |
| `src/components` | The parts of each page |
| `src/content/default.ts` | All text, links, projects and tools the site starts with |
| `src/content/guides.ts` | Laws of UX and Atomic Design texts |
| `src/motion` | Smooth scroll, animations, tools you can throw, glass effect, Inspect |
| `src/dashboard` | The full page dashboard. The site shows the edits after Save |
| `src/lib/store` | Where dashboard edits are saved |
| `public/img` | Pictures |

## Save dashboard edits for every visitor

The site uses the same Firebase project as the old one. Its values are in `src/lib/store/firebase-applet-config.json`.

1. In the Firebase console open Firestore Database > Rules. Paste `firestore-additions.rules` right under `match /databases/{database}/documents {` and publish. Leave the existing rules in place. This is needed once.
2. Open the dashboard, enter the password and sign in with the owner's Google account. The accounts are listed in `src/lib/store/firebase-config.ts` and in `isSiteOwner()` in the rules.

A save shows on the site within about a minute. Uploaded files are kept in Firestore, up to 740 KB each. Pictures are made smaller automatically.

## About the password

`0000` only keeps casual visitors away: anyone who reads the code can find it. What protects the site is the Google sign-in together with the Firestore rules, so nobody else can save. The password is in `src/dashboard/Dashboard.tsx`.

## Put it on Vercel

Every push to `main` goes live. No environment variables are needed.

Google Analytics runs only on the address in `NEXT_PUBLIC_SITE_URL`, not on previews, not on your computer and not on the dashboard.
