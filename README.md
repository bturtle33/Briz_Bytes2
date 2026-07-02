# Our Corkboard 💛

A private, cozy, drag-and-drop corkboard for two people — photos, videos, sticky
notes, doodles, voice memos, a shared bucket list, countdowns, a memory map,
and more. Built with Next.js, TypeScript, Tailwind, Framer Motion, and Supabase.

No user accounts. One shared password gets you in. Everything syncs live
between both of you via Supabase Realtime.

---

## 1. What's inside

```
corkboard/
├── middleware.ts              # password-gate for every route
├── src/
│   ├── app/
│   │   ├── page.tsx           # the corkboard itself
│   │   ├── login/page.tsx     # password screen
│   │   ├── layout.tsx, globals.css
│   │   └── api/
│   │       ├── login/route.ts     # verifies password, sets session cookie
│   │       ├── logout/route.ts
│   │       └── weather/route.ts   # Open-Meteo proxy (no API key needed)
│   ├── components/            # Board, items, widgets, modals, popovers
│   ├── hooks/                 # useBoardItems, usePresence, useUndoRedo, ...
│   └── lib/                   # Supabase clients, auth, types, utils
├── supabase/
│   ├── schema.sql             # tables + RLS + realtime publication
│   └── storage.sql            # the "media" storage bucket + policies
└── .env.example
```

## 2. Install & run locally

**Requirements:** Node 18.18+ (Node 20 recommended), a free [Supabase](https://supabase.com) project.

```bash
npm install
cp .env.example .env.local
# fill in .env.local — see section 3 and 4 below
npm run dev
```

Visit `http://localhost:3000`. You'll be redirected to `/login` and asked for
the password you set in `SITE_PASSWORD`.

## 3. Connect Supabase

1. Create a project at [supabase.com](https://supabase.com) (free tier is fine to start).
2. In **Project Settings → API**, copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (server-only, never expose this)
3. Open **SQL Editor → New query**, paste the contents of `supabase/schema.sql`, run it.
4. Run `supabase/storage.sql` the same way — this creates the public `media`
   bucket used for photos, videos, doodles, and voice memos.
5. Confirm Realtime is on: **Database → Replication** should show `items`,
   `settings`, `bucket_items`, `countdowns`, `journal_entries`, and
   `mood_log` included in the `supabase_realtime` publication (the SQL script
   does this for you, but it's worth a glance).

### A note on security

This app skips Supabase Auth on purpose — you asked for a single shared
password instead of accounts. That password is checked server-side and gates
every page via `middleware.ts` and a signed, httpOnly cookie. Because the
browser talks to Supabase directly for Realtime sync, though, the Supabase
**anon key** does ship to the browser, and `schema.sql` sets Row Level
Security policies that allow that anon key full read/write access. In
practice this means: the password screen keeps casual visitors out, but
someone who deliberately extracted your anon key from browser dev tools could
bypass it and hit Supabase directly. For two people sharing a private link,
that's a reasonable tradeoff — just don't publish your `.env` values or repo
publicly. If you want stronger guarantees later, the natural upgrade path is
routing all reads/writes through Next.js API routes (using the service role
key) and proxying Realtime over Server-Sent Events, so the anon key never
reaches the browser at all.

## 4. Set your password and identities

In `.env.local` (and later in your host's environment variables):

```bash
SITE_PASSWORD=something-only-the-two-of-you-know
AUTH_SECRET=$(openssl rand -base64 32)   # any long random string works
NEXT_PUBLIC_PARTNER_A_NAME=Lewis
NEXT_PUBLIC_PARTNER_B_NAME=YourPartnersName
```

The first time each of you opens the app on a device, you'll be asked "who's
pinning today?" — that choice is remembered per-device (not per-account) and
is used for the visitor indicator, journal authorship, and mood tracker.

**To change the password later:** update `SITE_PASSWORD` in your host's
environment variables and redeploy. Everyone currently logged in stays logged
in until their cookie expires (60 days) or they log out; new logins need the
new password.

### Weather widget locations

Set approximate coordinates for both of you:

```bash
NEXT_PUBLIC_PARTNER_A_LAT=53.4808
NEXT_PUBLIC_PARTNER_A_LNG=-2.2426
NEXT_PUBLIC_PARTNER_A_LABEL=Manchester

NEXT_PUBLIC_PARTNER_B_LAT=10.3157
NEXT_PUBLIC_PARTNER_B_LNG=123.8854
NEXT_PUBLIC_PARTNER_B_LABEL=Cebu
```

This uses [Open-Meteo](https://open-meteo.com), which is free and needs no API key.

## 5. Deploy to Vercel (recommended)

1. Push this repo to GitHub (see section 8).
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. Add every variable from `.env.example` under **Settings → Environment
   Variables** (both `Production` and `Preview`).
4. Deploy. Vercel auto-detects Next.js — no build config needed.
5. Share the resulting `https://your-project.vercel.app` URL with your
   partner along with the password.

## 6. Deploy to Netlify

1. Push to GitHub.
2. In Netlify: **Add new site → Import an existing project**.
3. Build command: `npm run build`. Publish directory: `.next`.
4. Install the official **Next.js Runtime** plugin (Netlify prompts for this
   automatically when it detects a Next.js app) so middleware and API routes
   work correctly.
5. Add the same environment variables as above under **Site configuration →
   Environment variables**.

## 7. Deploy to any Node.js server

```bash
npm install
npm run build
npm start   # serves on port 3000 by default; set PORT to change it
```

Put this behind a reverse proxy (nginx, Caddy) with HTTPS termination — the
session cookie is marked `secure` in production, so it requires HTTPS to be
set/read correctly. Set all the same environment variables in your server's
process manager (e.g. `pm2`, systemd `EnvironmentFile`, or a `.env` loaded by
your process).

## 8. Connect to your GitHub repo

From inside this project folder:

```bash
git init                      # skip if already a git repo
git add -A
git commit -m "Our Corkboard"
git remote add origin https://github.com/bturtle33/Corkboard_website_v1.git
git branch -M main
git push -u origin main
```

## 9. Back up the database

Supabase keeps automatic backups on paid plans. For a manual backup at any
time:

```bash
# using the Supabase CLI (npm install -g supabase)
supabase db dump --db-url "postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres" -f backup.sql
```

Or from the dashboard: **Database → Backups** (paid plans) — or just export
each table's data as CSV from the **Table Editor** for a quick manual backup.
Uploaded media lives in the `media` storage bucket; you can download it in
bulk from **Storage → media** or via the Supabase CLI (`supabase storage
download`).

## 10. Feature notes

- **Undo/redo** works at the board level — it snapshots the whole item list
  before drag/resize/delete/duplicate actions and reconciles Supabase to
  match when you undo or redo. History resets on page refresh.
- **Time capsules**: give any item a "hide until" date in its details panel.
  It shows as a locked placeholder with a day countdown to both of you until
  that date arrives, then unlocks automatically.
- **Interactive map**: add latitude/longitude to an item's details (right-click
  a spot on Google Maps to copy coordinates) and it'll appear on the map view.
- **Visitor indicator**: uses Supabase Realtime Presence — no extra setup
  needed, it just works once both of you have opened the app.
- Uploaded photos are compressed client-side before upload (max 1280px wide)
  to keep storage and load times reasonable; videos, audio, and files upload
  as-is up to the 200MB bucket limit set in `storage.sql` (adjust there if
  you need more).

## 11. Troubleshooting

- **Stuck on "saving..."**: check the browser console for a Supabase error —
  most often it's an RLS policy that didn't get created; re-run
  `supabase/schema.sql`.
- **Uploads fail**: confirm `supabase/storage.sql` ran successfully and the
  `media` bucket shows as **Public** in the Storage dashboard.
- **Middleware 500 error**: you're missing `AUTH_SECRET` in your environment.
- **Weather widget blank**: check that all four `NEXT_PUBLIC_PARTNER_*_LAT`
  / `LNG` variables are set and are valid numbers.

Built with love, for the two of you. 💛
