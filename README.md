<div align="center">

# NaviLag

**All of UNILAG. One app.**

Find any place on campus, practise real past questions, and never miss a class.
Built for University of Lagos freshers and students.

[**navilag.vercel.app**](https://navilag.vercel.app) · Free · No ads

![Next.js](https://img.shields.io/badge/Next.js_16-000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232a?logo=react&logoColor=61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-0f172a?logo=tailwindcss&logoColor=38bdf8)
![Supabase](https://img.shields.io/badge/Supabase-1c1c1c?logo=supabase&logoColor=3ecf8e)
![Vercel](https://img.shields.io/badge/Vercel-000?logo=vercel&logoColor=white)

![NaviLag home page](docs/screenshots/home.jpg)

</div>

## Why NaviLag

Every year, thousands of freshers arrive at UNILAG and hit the same three problems:

1. **They get lost.** Faculty buildings, halls and lecture venues are spread across a big campus, and directions from strangers don't always agree.
2. **They can't find past questions.** PDFs are scattered across WhatsApp groups, often blurry, mislabelled or paid for.
3. **They miss classes.** Timetables change, venues are unfamiliar, and there's no reminder.

NaviLag puts the answer to all three in one place.

## Features

| | |
|---|---|
| 📍 **Campus map** | A 3D map of UNILAG with walking directions to halls, faculties, lecture venues, banks and food spots. Tilt, rotate, switch to satellite, and follow the route in walking mode. |
| 📄 **Past questions** | Real tests, exams and compilations, organised by faculty, course and session. Includes lecture notes from course reps. Browsing is open to everyone; opening a paper needs a free account. |
| 🗓️ **Timetable** | Add your classes and get a countdown to the next one, walking directions to each venue, and a calendar feed that syncs to Google or Apple Calendar with a reminder 30 minutes before class. |
| 🧭 **Freshers guide** | Everything for week one: the first four places to find, a screening checklist, every office you'll need, and tips from older students. |
| 🏅 **Campus Explorer** | Check in at places, earn XP, keep a streak and unlock badges. Stored on your device, no account needed. |
| 💬 **Feedback** | An in-app assistant (powered by SAIM) that takes questions and bug reports. |

<table>
  <tr>
    <td><img src="docs/screenshots/past-questions.jpg" alt="Past questions page"></td>
    <td><img src="docs/screenshots/timetable.jpg" alt="Timetable page"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/course.jpg" alt="A course page with papers listed by session"></td>
    <td><img src="docs/screenshots/freshers.jpg" alt="Freshers guide"></td>
  </tr>
</table>

## Tech stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling:** Tailwind CSS v4 and CSS 3D transforms; framer-motion for a few interactions
- **Map:** MapLibre GL with free OpenFreeMap vector tiles (no API key), FOSSGIS pedestrian routing with road and straight-line fallbacks
- **Data and auth:** Supabase (Postgres with row-level security, Auth with Google and email, Storage for PDFs)
- **State:** Zustand; Fuse.js for fuzzy place search
- **Hosting:** Vercel, with Vercel Analytics

## Project structure

```
app/
  page.tsx                 Home
  map/                     Campus map and directions
  location/[id]/           A single place
  pyq/                     Past questions: faculties → courses → papers
  timetable/               Personal timetable
  api/timetable/[token]/   iCalendar feed for calendar apps
  freshers/                Freshers guide
  admin/pyq/               Admin: review uploads, manage courses and notes
  (auth)/                  Sign in, sign up, password reset
components/                UI grouped by feature (map, pyq, timetable, home, ...)
lib/
  data/locations.ts        Campus places and coordinates
  data/coordOverrides.ts   Hand-fixed pin positions
  map/                     MapLibre setup, layers, OpenStreetMap snapping
  supabase/                Browser and server clients
supabase/                  SQL setup and migrations
docs/screenshots/          Images used in this README
```

## Getting started

You need Node.js 20+ and a Supabase project.

```bash
git clone https://github.com/Genius-mu/navilag.git
cd navilag
npm install
```

Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Optional: in-app feedback assistant
NEXT_PUBLIC_SAIM_BUSINESS_ID=
NEXT_PUBLIC_SAIM_URL=
```

Set up the database by running `supabase/LAUNCH_SETUP.sql` once in the Supabase SQL editor. It creates the pin reports and lecture notes tables and their access rules.

Then start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Admin guide

Admins are users listed in the `admins` table. Signed-in admins see extra items in the account menu.

**Past questions and notes.** Go to *Admin · Papers & notes*. Uploaded papers wait in a review queue and only appear to students once approved. You can also bulk upload, add courses, and manage lecture notes there.

**Fixing map pins.**

1. Open *Admin · Fix map pins* (or `/map?calibrate=1`) and switch to satellite.
2. Start with the "Check these first" list. Drag each pin onto the building's entrance, or try *Auto-snap to OpenStreetMap*.
3. Press *Copy fixes* and paste the result into `lib/data/coordOverrides.ts`.

Students can also tap **Pin off?** while standing at a building. Reports go to the `pin_reports` table, and the `pin_report_summary` view shows positions several students agree on.

**Feedback.** Conversations from the in-app assistant appear in the SAIM dashboard under Conversations.

## Roadmap

- [x] 3D campus map with walking directions
- [x] Past questions by faculty, course and session
- [x] Timetable with calendar sync
- [x] Freshers guide
- [x] Lecture notes
- [ ] **Uploader accounts** so 200L and 300L students who run tutorials can upload their materials
- [ ] **Tutorial rooms:** tutors create a private room, invite students, share PDFs and write notes together
- [ ] Past questions for every faculty

## Contributing

Spotted a wrong pin, a missing place, or a mislabelled paper? Use the Feedback button in the app or [open an issue](https://github.com/Genius-mu/navilag/issues).

Have past questions for your course, or run tutorials? Reach out and you can get an upload account.

## Author

Built by **Mustapha Adegbite**, Physics student at UNILAG.

[Portfolio](https://mustaph.vercel.app) · [GitHub](https://github.com/Genius-mu)
