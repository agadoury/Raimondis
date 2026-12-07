# Les Raimondis — 4th Edition

A small nomination site for the team's end-of-year award show. Colleagues pick their name, create a 4-digit code, and recommend teammates for award categories they invent. **Nobody sees anyone else's nominations**; only the admin does, at `/admin`.

Next.js (App Router) · Tailwind CSS · Upstash Redis · English / French.

## Go live on Vercel (about 5 minutes)

There are no settings to type in. The only thing to connect is the database.

1. **Import the repo.** In [Vercel](https://vercel.com/new), choose **Add New → Project**, import this GitHub repository, keep every default and click **Deploy**. The site builds, but nothing can be saved until step 2.
2. **Add the database.** Open the project, go to the **Storage** tab, click **Create Database**, and pick **Upstash → Upstash for Redis**. Choose the **Free** plan and a region near you (for example `us-east-1`), then **connect it to this project** for all environments. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` to the project for you.
3. **Redeploy** so the new variables are picked up: **Deployments → ⋯ on the latest one → Redeploy**.
4. **Try it.** Open the site, pick your name, choose a code and submit a nomination. Then click **Admin** in the footer (password `admin123`) to see it.

If signing in shows **"The site's database isn't connected yet"**, step 2 or 3 is missing: connect Upstash for Redis, then redeploy. If it shows "Something went wrong", the database is connected but not answering; check the function logs in Vercel.

If a build ever fails with **No Output Directory named "public"**, the project's Framework Preset is not set to Next.js. `vercel.json` in this repo sets it for you; you can also change it under **Settings → Build and Deployment → Framework Preset**.

Button names in Vercel change now and then; the flow is always: import, deploy, attach Upstash Redis from the Storage tab, redeploy.

### Clear your test data before sharing the link

In Vercel, open **Storage → your database → Open in Upstash**, go to the **Data Browser**, and delete the keys `raimondis:nominations` and `raimondis:codes`. Deleting `raimondis:codes` lets everyone (including you) choose a fresh code.

## Running the event

- **Admin** is the link in the footer of every page (or go to `/admin`).
- **Someone forgot their code**, or found their name already taken: in the admin page, scroll to **Login codes**, choose their name and either type a new 4-digit code and click **Set code**, or click **Clear code** so they can choose their own. Their nominations are kept.
- **Results:** the admin page shows every nomination grouped by nominee, with who submitted it, filters and an **Export CSV** button.
- **The deadline is shown, not enforced.** The site keeps accepting nominations after the date in the header.
- **Anyone with the link can open the site** and see the list of names. The 4-digit code protects each person's nominations, not the site itself, so share the link with the team only.

## The awards show

When nominations close, present the winners from **Admin → Present the show** (`/admin/show`). It opens full screen in the browser: an animated intro, then one slide per category with its nominees. Click, or press → / Space, once for "And the Raimondi goes to…", and again for the winner. ← goes back, **F** toggles full screen. Like the results, it needs the admin password.

Edit the categories at **Admin → Edit the categories** (`/admin/show/edit`): rename them, add or remove nominees (up to 6), pick each winner, reorder, add or delete categories. Each person's real nominations are listed under their name for inspiration. Every change saves on its own in the database, and an open show picks it up as soon as you switch back to its tab. Until the first change, the show uses the suggested categories in `lib/show.ts`; **Reset to the suggested categories** goes back to them. Photos added to `public/photos` show up on the slides too.

## Adding photos (optional)

Cards show each person's initials by default. To show a photo instead:

1. Name each image after the person's `id` in `data/colleagues.json`, for example `alex-gadoury.jpg` or `francois-xavier-groulx.png`. JPG, PNG and WebP work. Square, face-centred photos look best; any size is fine.
2. Put the files in the `public/photos` folder. On GitHub: open that folder, then **Add file → Upload files**, and commit.
3. Vercel redeploys on its own, and those people's cards now show their photo. Anyone without a file keeps their initials.

Photos appear in black and white, and turn to colour with a gold frame once you have nominated the person. Only add photos people are happy to have on the site: anyone with the link can see them.

## The intro

The first time someone opens the site, a short animated intro plays in a popup, like a 30-second video: what the Raimondis are, what to do, and the deadline. It can be skipped at any point, stepped through with the arrows or by tapping either side, and replayed with **Watch the intro** on the landing page. Its text is under `tour` in `lib/i18n.ts`; the length of each scene is `SECONDS` in `app/Intro.tsx`.

## Things you may want to change

| What | Where |
|---|---|
| Deadline shown on the site | `DEADLINE` in `lib/i18n.ts` |
| Any wording, in English or French | `lib/i18n.ts` |
| The list of colleagues | `data/colleagues.json` |
| Admin password | `ADMIN_PASSWORD` in `lib/config.ts` |
| Nominations allowed per person per hour (60) | `RATE_LIMIT_PER_HOUR` in `lib/config.ts` |
| Colours and fonts | `app/globals.css` and `app/layout.tsx` |

## Run it locally

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000. With no environment variables set, everything is kept in memory (and vanishes when you stop the server), so you can try the whole site without a database.

To use the real database locally, copy `.env.example` to `.env.local` and paste the two values from Vercel under **Storage → your database**.

## How it works

```
data/colleagues.json   the team
public/photos/         optional photos, one per person, named after their id
lib/shared.ts          sorting, accent-free search, initials (used by server and browser)
lib/i18n.ts            every UI string, EN + FR, and the deadline
lib/config.ts          server-only settings (admin password, rate limits)
lib/auth.ts            cookies: who is signed in, admin
lib/store.ts           the only file that talks to Redis
app/actions.ts         the only way to write: sign in, submit, delete, admin login, set a code
app/page.tsx           "Who are you?" → nomination board
app/PickVoter.tsx      landing page: title, name list, 4-digit code
app/Intro.tsx          the animated intro popup
app/admin/             results table, login codes and CSV export
```

**Data.** Redis keys:

- `raimondis:nominations`: a hash of nomination id → `{ id, nomineeId, awardName, reason, voterId, voterName, createdAt }`.
- `raimondis:codes`: a hash of colleague id → their 4-digit code, stored hashed (never the code itself).
- `raimondis:limit:…`: counters that expire after an hour, for the rate limits (60 nominations per person, 10 sign-in attempts per name).

**Signing in.** The first time someone picks a name, the code they type is saved for that name. After that, the same code is required for that name, on any device. A signed, httpOnly cookie keeps them signed in for 90 days. The signing secret is the Redis token Vercel already holds, so there is nothing extra to configure.

**No spoilers, by construction.**

- The only nominations a voter is ever sent are the ones written under their own name, loaded on the server after checking their signed cookie.
- All nominations are loaded in exactly two places, `/admin` and `/admin/export`, and both check the admin cookie first.
- The voter's identity comes from their cookie, never from the request, so nobody can submit or delete as someone else.
- `lib/config.ts`, `lib/auth.ts` and `lib/store.ts` import `server-only`, so the build fails if browser code ever imports them. The admin password is never in the JavaScript sent to browsers.

**Good to know.**

- A 4-digit code is light protection, suited to a fun internal vote. Guessing is limited to 10 tries per name per hour.
- The CSV uses commas, UTF-8 with a BOM, and Montréal time. If Excel shows everything in one column (this happens with French regional settings), use **Data → From Text/CSV** instead of double-clicking the file.

See [TESTING.md](TESTING.md) for the manual test checklist.
