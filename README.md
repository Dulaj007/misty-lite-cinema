<div align="center">

# Misty Lite Cinema

**A modern cinema website for Colombo: poster-led browsing, daily showtimes, early booking for big openings, and seat picking with a live 3D view of the hall.**

Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Motion · React Three Fiber

</div>

![Misty Lite Cinema home page](docs/images/home-hero.jpg)

## About

Misty Lite Cinema is the website for a three-hall cinema: **C1 Standard**, **C2 Dolby Atmos** and **C3 IMAX**. It is built around one idea: get from "what's on?" to "this seat" in as few taps as possible, with the films' own artwork doing the selling.

- **Every hero slide books:** now-showing films link to their showtimes, and coming-soon films can be booked early for opening week.
- **Tap a time, choose a seat:** showtimes appear under every poster, and tapping one goes straight to seat picking.
- **See the view before you buy:** in hall C1 the camera flies to the seat you pick in a 3D model of the real hall, and shows how far you are from the screen.

> **Status: Phase 1.** The whole front end is built and runs on typed seed data. Accounts, a database, real seat holds and payments come in later phases (see [Roadmap](#roadmap)).

## Features

### Home page
- **Hero slideshow:**
  - Full-bleed key art, with the film's poster beside the copy.
  - Primary buttons are always **Book Tickets** or **Book Early**, plus a live "Next show" link straight to seats.
  - Auto-advances, pauses on hover, supports swipe and arrow keys, and starts paused for reduced motion.
- **Now showing:** a day picker and big poster cards with a **Book now** tag, with tap-to-book showtime pills under each poster.
- **Our halls:**
  - An interactive showroom for C1, C2 and C3, showing the real seat count and lowest price for each.
  - A button books the hall's next show.
- **Save the date:** coming-soon cards with a calendar tile, a live countdown, **Book early** and **Add to calendar**.
- **Offers:** a bento grid with copyable promo codes.
- **Members:** a glossy member card with sample notifications and the perks of a free account.

### Movies and schedule
- **Movie pages:** a cinematic banner and **that film's whole week of showtimes**, one row per day. Coming-soon films show their opening week, already on sale.
- **Schedule:** the full schedule by date and screen type, with shareable URLs (`?date=`, `?format=`).
- **Event pages:** the *Dunesday* double feature lists both films' opening weekend, ready to book.

### Seat booking
- **Seat map:** fits any screen, with a zoom mode for touch, plus keyboard and screen-reader labels.
- **Real hall rules:** couple boxes are sold as pairs, each seat can be Full or Half price, and you can book up to 8 seats.
- **3D hall view (C1):**
  - React Three Fiber with instanced seats, and the film playing on the curved screen.
  - Camera flights to any seat, a natural ~74° field of view, and the distance and off-centre angle for every seat.
  - Full-screen mode.
- **Checkout review:** every seat is re-validated on the server.

### Built in throughout
- **Responsive:** no horizontal scrolling at 390, 768, 1024 or 1440 px.
- **Accessible:** visible focus, ARIA tablists and dialogs, and reduced-motion support everywhere.
- **Fast:** ISR (60 s), a CSS-only first hero paint for LCP, and optimised WebP images.
- **SEO:** metadata, Open Graph, `MovieTheater` JSON-LD, `sitemap.xml` and `robots.txt`.

## Screenshots

| | |
| --- | --- |
| ![Now showing](docs/images/now-showing.jpg) | ![Our halls](docs/images/halls.jpg) |
| **Now showing:** pick a day, tap a time | **Our halls:** C1, C2 and C3 at a glance |
| ![Seat picking with the 3D hall view](docs/images/seat-picker-3d.jpg) | ![Movie page](docs/images/movie-page.jpg) |
| **Seat picking:** the view from seat F5 in 3D | **Movie page:** the film's week of showtimes |
| ![Coming soon](docs/images/coming-soon.jpg) | ![Members](docs/images/members.jpg) |
| **Save the date:** book early or add to calendar | **Members:** what a free account gets you |

<p align="center"><img src="docs/images/mobile-home.jpg" alt="Home page on a phone" width="300"></p>

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router, Turbopack, ISR), React 19, TypeScript |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) with design tokens in `@theme` |
| Animation | [Motion](https://motion.dev) and CSS animations, both respecting `prefers-reduced-motion` |
| 3D | [three.js](https://threejs.org), [React Three Fiber](https://r3f.docs.pmnd.rs) and drei |
| UI | [Radix Dialog](https://www.radix-ui.com), [lucide-react](https://lucide.dev) icons, Inter via `next/font` |
| Validation | [zod](https://zod.dev) for env vars, query strings, forms and checkout |

## Getting started

**Requirements:** Node.js 20.9 or later, and npm.

```bash
git clone https://github.com/Dulaj007/misty-lite-cinema.git
cd misty-lite-cinema
npm install
cp .env.example .env.local   # only NEXT_PUBLIC_SITE_URL is needed for now
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Project structure

```text
src/
├─ app/
│  ├─ (site)/page.tsx           Home page
│  ├─ (site)/(inner)/           Every other page (shares the nav and footer)
│  │  ├─ movies/                Movies list and movie pages
│  │  ├─ schedule/              Full schedule
│  │  ├─ book/[showtimeId]/     Seat picking and checkout review
│  │  ├─ events/[slug]/         Featured events (e.g. Dunesday)
│  │  ├─ screens/  offers/      Halls and offers
│  │  └─ …                      Info and account pages (placeholders)
│  ├─ api/showtimes/            One day's schedule as JSON (never cached)
│  └─ layout.tsx  globals.css   Root layout and theme
├─ components/
│  ├─ home/                     Hero, now showing, halls, coming soon, offers, members
│  ├─ booking/                  Seat map, seat picker, 3D hall
│  ├─ layout/                   Nav and footer
│  ├─ cards/                    Movie, offer and hall cards
│  └─ ui/                       Buttons, chips, badges, reveal and other primitives
├─ data/
│  ├─ seed/                     Movies, halls, showtimes, offers and events
│  └─ halls/c1-seats.json       Seat positions of hall C1
├─ lib/                         Types, time helpers, site config, schemas
└─ server/
   ├─ queries/                  The only way pages read data
   └─ actions/                  Server actions (newsletter)
public/
├─ assets/                      Posters, backdrops, hall and offer images
└─ models/c1/                   3D models of hall C1
docs/                           Decisions, changelog, asset notes, README images
```

### How data works
- **Pages never read data files directly.** Everything goes through `src/server/queries`, which today reads typed seed data. Phase 2 replaces the function bodies with database calls; the function signatures and every page stay the same.
- **Showtimes are generated deterministically:** five staggered shows per hall per day. From release day, big openings take the IMAX shows and C2's evening shows, which is why coming-soon films can be booked early.
- **Times use the cinema's timezone:** everything is stored in UTC and shown in `Asia/Colombo`.

## Roadmap

- **Phase 2: content and data.** A database, an admin for films, showtimes and offers, and saving newsletter sign-ups.
- **Phase 3: accounts and payments.** Sign-in, ticket alerts and members' early access, real seat inventory with holds, online payment and e-tickets by email.
- **3D views for C2 and C3** once those halls are measured and modelled.

## Documentation

- [docs/DECISIONS.md](docs/DECISIONS.md): why things are the way they are.
- [docs/CHANGELOG.md](docs/CHANGELOG.md): what changed in each version.
- [docs/ASSETS.md](docs/ASSETS.md): where every image comes from, and which are placeholders.

## Credits

- **3D hall:** the hall model, seat model and C1 seat data come from [chathuka55/LiteCinemas-3D-Booking](https://github.com/chathuka55/LiteCinemas-3D-Booking). They were ported here to React Three Fiber.
- **Film artwork:** posters and stills belong to their respective studios and are used only as placeholders to demonstrate the design. Several posters, the hall photos and the offer images are stand-ins to be replaced.
- **Cinema details:** the address, phone number and opening hours are placeholders.
