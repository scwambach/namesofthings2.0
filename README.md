# Names of Things

**An ongoing catalogue of invented names for bands, albums, songs, podcasts, horses, and anything else that needs one.**

### Live site: [https://namesofthings.com](https://namesofthings.com)

[![Names of Things home page](docs/screenshots/home.png)](https://namesofthings.com)

Every entry began as a joke, a dare, or an accident. Someone says something that would make a great band name, and this is where it gets written down. Anyone can browse and search the catalogue. Signing in lets you add to it.

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Supabase setup](#supabase-setup)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Deployment](#deployment)
- [Sanity and the old data](#sanity-and-the-old-data)

## Features

- **Submit a name.** Pick Band, Album, Song, Podcast or Horse, or choose *Other +* and make up a category. Bands, albums and songs can also have a genre.
- **Browse by category.** Entries are listed newest first, with 25, 50 or 100 per page. *Others* collects every custom category.
- **Fuzzy search.** Search every title as you type, with some tolerance for typos.
- **Accounts.** Sign in with Google, or with an email and password.
- **My Things.** See everything you have submitted.
- **Avatars.** Use your Google picture, upload your own, or fall back to your initial.
- **Slack notifications.** Each new submission is posted to a Slack channel.
- **Living background.** The faint, tilted text behind each page is made from the names in the catalogue.
- **Mobile layout.** Small screens get a full-screen menu.
- **Search and sharing basics.** Includes a sitemap, `robots.txt`, page metadata and a generated social sharing image.

## Screenshots

Submitters' names and pictures are replaced with placeholders here.

### Submitting a name

The genre field appears only for bands, albums and songs.

![Submission form filled in for a band called Space Vegas](docs/screenshots/submit-form.png)

### Browsing a category

![List of horse names with their type, date and submitter](docs/screenshots/list.png)

### Searching

![Search results for the word space](docs/screenshots/search.png)

### Logging in

![Email and password log in form](docs/screenshots/login.png)

### Mobile

| Home | Menu |
| --- | --- |
| <img src="docs/screenshots/mobile-home.png" alt="Home page on a phone" width="300"> | <img src="docs/screenshots/mobile-menu.png" alt="Full-screen menu on a phone" width="300"> |

## Tech stack

| Area | Tool |
| --- | --- |
| Framework | [Next.js 15](https://nextjs.org) (App Router) and React 18 |
| Language | TypeScript |
| Styling | Tailwind CSS 3, with the Press Start 2P font |
| Database, auth and file storage | [Supabase](https://supabase.com) |
| Search | [Fuse.js](https://www.fusejs.io), in the browser |
| Icons | [Phosphor](https://phosphoricons.com) |
| Dates | [Day.js](https://day.js.org) |
| Notifications | Slack incoming webhook |
| Legacy content editor | [Sanity Studio](https://www.sanity.io) at `/studio` |
| Hosting | [Netlify](https://www.netlify.com) |

## Getting started

You need the Node version in [`.nvmrc`](.nvmrc) (24.19.0), npm, and a Supabase project.

1. Clone the repo and install packages:

   ```bash
   git clone https://github.com/scwambach/namesofthings2.0.git
   cd namesofthings2.0
   nvm use
   npm ci
   ```

2. Create a `.env` file in the project root using the [variables below](#environment-variables). Git ignores it.

3. If the Supabase project is new, follow [Supabase setup](#supabase-setup).

4. Start the site, then open [http://localhost:3000](http://localhost:3000):

   ```bash
   npm run dev
   ```

> [!WARNING]
> Local development uses whichever Supabase project and Slack webhook are in `.env`. With production values, a test submission goes into the real catalogue and the real Slack channel.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Creates a production build |
| `npm run start` | Serves the production build |
| `npm run lint` | Runs ESLint |

There is no automated test suite.

## Environment variables

```bash
# Required
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Slack notifications
NEXT_SLACK_WEBHOOK=

# Only for Sanity Studio and the old export script
NEXT_SANITY_ID=
NEXT_SANITY_DATASET=
SANITY_API_READ_TOKEN=
```

| Variable | Needed for | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Everything | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sign-in and sessions | Safe to expose to the browser |
| `SUPABASE_SERVICE_ROLE_KEY` | Reading and writing data | **Secret.** Bypasses row level security, so use it only on the server |
| `NEXT_SLACK_WEBHOOK` | Submitting names | **Secret.** Without it, the name is still saved but the form shows an error |
| `NEXT_SANITY_ID`, `NEXT_SANITY_DATASET` | `/studio` and the export script | The rest of the site runs without them |
| `NEXT_SANITY_API_VERSION` | `/studio` | Optional. Defaults to `2024-03-27` |
| `SANITY_API_READ_TOKEN` | The export script | **Secret** |

## Supabase setup

### Tables

The repo has no script that creates the tables. This SQL is a starting point worked out from the columns the code uses, not a dump of the production database:

```sql
create table genres (
  id uuid primary key default gen_random_uuid(),
  source_id text not null unique,
  title text not null
);

create table things (
  id uuid primary key default gen_random_uuid(),
  source_id text not null unique,
  title text not null,
  description text,
  type_of_name text not null,
  genre text,
  person text,
  "user" text,
  created_at timestamptz not null default now()
);

-- The site reads and writes with the service role key, which bypasses this.
alter table genres enable row level security;
alter table things enable row level security;
```

- `things.genre` holds the genre's title, not an ID.
- `things.user` holds a JSON string with the submitter's name, email and image. Treat it as private.
- Add rows to `genres` to fill the genre menu on the form.

### Sign-in

1. Turn on the **Email** and **Google** providers in Supabase Auth. Google needs its own OAuth client ID and secret, entered in Supabase.
2. Add these redirect URLs:
   - `http://localhost:3000/auth/callback`
   - `https://namesofthings.com/auth/callback`

### Avatars

Create a public storage bucket named `avatars`. For a different Supabase project, also replace the `*.supabase.co` hostname in [`next.config.mjs`](next.config.mjs), or uploaded avatars won't load.

## How it works

### Pages

| Route | Purpose |
| --- | --- |
| `/` | Introduction and submission form |
| `/list?typeOfName=Band` | Entries in one category: `Band`, `Album`, `Song`, `Podcast`, `Horse` or `Other` |
| `/search` | Search the whole catalogue |
| `/login` | Email log in and sign up |
| `/my-things` | The signed-in person's entries |
| `/studio` | Legacy Sanity Studio |

### Endpoints

| Route | Method | Purpose |
| --- | --- | --- |
| `/api/addThing` | POST | Saves a name to Supabase |
| `/api/slackSend` | POST | Posts a name to Slack |
| `/api/uploadAvatar` | POST | Stores an avatar for the signed-in person |
| `/auth/callback` | GET | Finishes Google sign-in |

### Data flow

```mermaid
flowchart LR
  Form[Submission form] --> Add["/api/addThing"]
  Form --> Slack["/api/slackSend"]
  Add --> DB[(Supabase)]
  Slack --> Channel[Slack channel]
  DB --> Pages[List, search and My Things]
```

- Pages load data on the server with the service role client in [`src/utils/supabaseClient.ts`](src/utils/supabaseClient.ts). Never import that file into a client component.
- [`middleware.ts`](middleware.ts) refreshes the Supabase session as people move around the site.
- The form saves to Supabase and posts to Slack at the same time. Its success or error message reflects the Slack request, so check the server logs if a name doesn't appear.
- Search loads the full catalogue, then filters it in the browser.

## Project structure

```text
├── docs/screenshots/     Images used in this README
├── middleware.ts         Refreshes the sign-in session
├── public/               Static files
├── sanity/               Legacy Sanity schemas and client
├── scripts/              One-off Sanity to Supabase export
├── src/
│   ├── app/              Pages, API routes, sitemap, robots and social image
│   ├── components/       Header, form, list, log in and layout
│   ├── data/             Early data files, not used by the site
│   ├── styles/           Global CSS, font and color palette
│   └── utils/            Supabase clients, types and helpers
└── supabase/             Output of the Sanity export
```

Import shortcuts such as `@components/*`, `@utils/*` and `@styles/*` are set in [`tsconfig.json`](tsconfig.json).

## Deployment

The live site at [https://namesofthings.com](https://namesofthings.com) is hosted on Netlify. To deploy your own copy:

1. Import the repo into Netlify, which detects Next.js. The build command is `npm run build`.
2. Add the [environment variables](#environment-variables).
3. Add your site's `/auth/callback` address to the Supabase redirect URLs.
4. For a different domain, replace `https://namesofthings.com` in [`layout.tsx`](src/app/layout.tsx), [`sitemap.ts`](src/app/sitemap.ts) and [`robots.ts`](src/app/robots.ts).

## Sanity and the old data

The catalogue used to live in Sanity and now lives in Supabase. Sanity Studio is still available at `/studio`, but **changes made there don't appear on the site**. Edit entries in Supabase instead.

[`scripts/export-sanity-to-supabase.mjs`](scripts/export-sanity-to-supabase.mjs) handled the move. It reads genres and names from Sanity and writes them to `supabase/`. It was a one-time job and isn't part of normal development. Its output includes submitter details, so don't commit or share it.
