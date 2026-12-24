# Mohit Panchal portfolio

Next.js, React and TypeScript.

## Run it

Needs Node.js 20.9 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000. The dashboard is at http://localhost:3000/dashboard, password `0000`.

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

Until Firebase is connected, edits stay in the browser they were made in.

1. Copy `.env.example` to `.env.local` and fill in the values. They are in `firebase-applet-config.json` of the old project:

   | Setting | Value to copy |
   | --- | --- |
   | `NEXT_PUBLIC_FIREBASE_API_KEY` | `apiKey` |
   | `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `authDomain` |
   | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | `projectId` |
   | `NEXT_PUBLIC_FIREBASE_APP_ID` | `appId` |
   | `NEXT_PUBLIC_FIREBASE_DATABASE_ID` | `firestoreDatabaseId` |
   | `NEXT_PUBLIC_OWNER_EMAILS` | The Google account you sign in with |

2. In the Firebase console open Firestore Database > Rules. Add the two blocks from `firestore-additions.rules` and publish. Leave the existing rules in place.
3. In Authentication > Settings > Authorized domains, check that your domain is listed.

A save shows on the site within about a minute. Uploaded files are kept in Firestore, up to 740 KB each. Pictures are made smaller automatically.

## About the password

`0000` only keeps casual visitors away: anyone who reads the code can find it. What protects the site is the Google sign-in together with the Firestore rules, so nobody else can save. The password is in `src/dashboard/Dashboard.tsx`.

## Put it on Vercel

Import the project in Vercel, add the settings from `.env.example` under Environment Variables, and deploy. Vercel finds Next.js by itself.

Google Analytics runs only on the address in `NEXT_PUBLIC_SITE_URL`, not on previews, not on your computer and not on the dashboard.
