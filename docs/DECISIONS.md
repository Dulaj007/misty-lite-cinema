# Decisions

1. **Next.js 16.5 scaffold, `cacheComponents` / `partialPrefetching` disabled.** The scaffold enables them, but they change how dynamic data (`Date`, `searchParams`) must be wrapped and forbid route-level `revalidate`. The spec calls for ISR (`revalidate = 60`), so they are off. Revisit in Phase 2.
2. **Placeholder brand: "Misty Lite Cinema", Colombo (Asia/Colombo, LKR).** Taken from the supplied logo asset. Real values go in `src/lib/config.ts` (spec section 15, Q1–3).
3. **Radix Dialog used directly instead of the shadcn CLI** (interactive generator). Same primitives, restyled to our tokens.
4. **Time handling via `Intl`** (`src/lib/time.ts`), no extra date library. Showtimes stored UTC, rendered in the cinema timezone.
5. **Home page stays static (ISR).** Now Showing renders today server-side; picking another day fetches `/api/showtimes?date=` (never cached). The home page no longer syncs `?date=` / `?format=` to the URL — that lives on `/schedule`, which reads `searchParams` server-side.
6. **Showtimes are generated deterministically relative to today** (`src/data/seed/showtimes.ts`), so the 7-day strip is always populated. Availability (available / almost full / sold out) is faked from a hash until Phase 3 inventory exists.
7. **Nav solidity uses a window scroll listener** (`scrollY > 8`); an IntersectionObserver version was unreliable. Scroll-spy uses IntersectionObserver.
8. **Brand glyphs inlined** (lucide has no brand icons).
9. **Design tokens:** all muted/subtle text colours pass AA on black (`#a1a1a6`, `#86868b`).
10. **Placeholder trailer:** the Dunesday event uses Blender's "Big Buck Bunny" so the trailer modal can be exercised. Replace with the real trailer.
11. **Only 6 movies** (4 Now Showing, 2 Coming Soon): only six supplied posters were usable.
12. **Newsletter action validates only**; persistence comes in Phase 2.
13. **Vitest not installed yet** (peer-dependency conflict with the scaffold's ESLint 10). Playwright is installed.

## Home page redesign (v2)

14. **Direction: Apple-style product page, not a listings site.** The page sells the *outing* before the movie: huge type, one idea per screen, scroll-driven motion, almost no chrome. Written for people who weren't planning to see a movie.
15. **Monochrome palette; colour comes from the content.** Black / near-black surfaces, `#f5f5f7` text, white pill CTAs. The gold accent and Oswald display face are gone — Inter only. Each movie and event carries an `accentColor` used for glows and ambient light, so colour always matches the poster.
16. **New data fields** (to add to the Prisma schema in Phase 2):
    - `Movie.accentColor: string | null`, `Movie.isFeatured: boolean` (featured movies appear in the hero).
    - `FeaturedEvent.subtitle: string | null`, `FeaturedEvent.accentColor: string | null`.
17. **Hero is an auto-advancing showcase** (`getHeroSlides`): active events first, then featured movies, max 6. Movies with a wide backdrop use the full-bleed "art" layout; poster-only movies get a blurred poster wash plus a floating 3D poster (desktop) or a full-screen poster (mobile).
    - The timer is a CSS animation on the progress bar (`onAnimationEnd` advances), so pausing is just `animation-play-state` — it pauses on hover, when the tab is hidden, and when the user presses pause.
    - Reduced-motion users start paused; swipe and arrow keys work.
18. **One-tap booking from the hero:** now-showing slides show "Next show: Tonight 7:45 PM · IMAX" (`getNextShowtime`) linking straight to `/book/[id]`.
19. **No hover-only actions on movie cards.** Showtimes are always-visible pills under each poster (orange dot = few seats left). Hover only adds a lift and an accent glow.
20. **Seats band merged into the final CTA** ("Your seat is waiting."), which rises in with parallax and shows how many shows are left today.
21. **Mobile Get Tickets bar** appears after the hero and hides while Now Showing is on screen.
22. **Countdowns use `useSyncExternalStore`** with a minute clock; the server snapshot renders `--` to avoid hydration mismatches.
23. **Removed `embla-carousel-react`.** Galleries are native horizontal scroll with snap points below `lg` and grids above.
24. **The first hero slide animates in with CSS, not Motion** (`.hero-intro` in `globals.css`). A Motion entrance waits for hydration, which made the hero copy the late LCP element (5.9 s on mobile). The CSS focus pull (blur plus rise, no opacity) paints on the first frame: LCP is now 0.9 s. Later slides still use Motion.
25. **No scroll-driven storytelling sections.** The word-by-word "Not in the mood for a movie?" statement, the "See it bigger. Feel it louder." scaling image and the sticky format story were removed after review: they read as a product launch page, not a cinema. Experiences is now a plain row of screen cards. Motion stays in the hero, card hovers and section reveals.

## Seat booking, halls and brand (v3)

26. **Three halls: C1 Standard, C2 Dolby Atmos, C3 IMAX. VIP removed.** The owner named the halls C1–C3. The mapping to formats is our assumption. Change it in `src/data/seed/cinema.ts` (`screens[].screenTypeId`).
27. **3D seat view comes from `chathuka55/LiteCinemas-3D-Booking`, C1 only.**
    - Shell and seat models live in `public/models/c1/`, the seat data in `src/data/halls/c1-seats.json`.
    - The scene is ported to React Three Fiber (`src/components/booking/hall-scene.tsx`). GSAP is swapped for Motion and there is no Draco or CDN decoder.
    - It loads only on C1 bookings. On phones it waits for a tap ("about 2 MB").
    - C2 and C3 show a "3D view coming soon" card. Their seat layouts and prices (`buildSimple` in `src/data/seed/halls.ts`) are placeholders.
28. **Seat rules (from the C1 data).**
    - Rows A–B are couple boxes, sold as a pair (LKR 900 each seat).
    - Rows C–K are ODC: Full LKR 800, Half LKR 400 (child under 12).
    - Max 8 seats per booking.
    - Sold seats are faked deterministically from the showtime's availability (`fakeTakenSeats`) until Phase 3 inventory exists.
29. **Checkout is a validated stub.** `/book/[id]/checkout?seats=F5.full,A1.box` re-checks every seat server-side: it exists, isn't sold, the ticket type fits the seat, and couple boxes are complete. Payment is disabled, so no seats are held yet.
30. **New movie fields** (Phase 2 schema):
    - `Movie.heroAlign: "left" | "right"` puts the hero copy on the side away from the subject. Right means right-aligned text, not just a right-hand block.
    - `Movie.heroLayout: "art" | "poster" | null`.
    - Every slide shows its poster on the outer edge beside the copy ([poster | text], mirrored for right-aligned slides), so the film is recognisable at a glance. Posters are hidden on phones, where the poster is already the background.
    - Double features fan out both posters (`FeaturedEvent.posterUrls`, Phase 2 field).
    - `heroLayout` now only picks the background: full-bleed still ("art") or an ambient poster wash for films without a wide image.
31. **Home "Now showing" = big poster cards with time pills underneath.** A form-like list with numbered steps was tried and rejected. The posters sell the films, and tapping a time goes straight to seat picking.
32. **Movie pages show that film's whole week at once**, one row per day with its times (`getMovieWeek`). No date tabs to click through.
33. **New brand mark: "projector light in the mist".**
    - A warm disc with mist bands drifting through it, plus the "Misty Lite / CINEMA" lockup (`src/components/brand-logo.tsx`).
    - It is pure SVG, so the gold PNG logo request is gone. The favicon matches.
34. **Floating capsule nav.**
    - Glass pill, hides while scrolling down and returns on scroll up (or on keyboard focus).
    - A highlight slides between links on hover.
    - Inner pages pad by `pt-20`; sections use `scroll-mt-20`.
    - The link row shows from 1024px. Below that it's logo + Book tickets + menu, because the links crowd the bar at tablet widths.
35. **Footer:** a newsletter card, a "Visit us" card (address, hours, directions, phone), link columns, a giant faded wordmark and a legal bar. The mobile ticket bar hides while the footer is on screen.
36. **"Book now" tag on every now-showing poster** (home grid and /movies). It is always visible, never hover-only, and opens that film's week of showtimes. The time pills under each poster still go straight to seats.
37. **Coming soon = "Save the date."**
    - Each card has the film's still, its poster and a calendar date tile.
    - The countdown is plain English: "15 days to go", "Opens tomorrow".
    - The bare `14 04 17` digits were removed: they didn't read as a countdown.
    - "Add to calendar" opens a pre-filled Google Calendar event (no backend). A real "Notify me" needs accounts (Phase 3).
38. **The closing section advertises membership** ("Members get more.") instead of "Your seat is waiting."
    - It shows the perks as the phone notifications a member would get.
    - The perks are placeholders to confirm with the owner: 48-hour early access matches the existing "Members Early Access" offer, while alerts, member deals and saved seats are proposed.
    - "Join free" goes to `/login`, which is a placeholder until accounts exist.
    - The centrepiece is a tilted Misty Lite member card with a light sheen; it straightens on hover. Two sample notifications float around it: tickets going live for the next coming-soon film, and tonight's tickets for a now-showing film. Both use real titles from the database.
    - Below the card, a row of four perks. The sheen and float animations only run when reduced motion is off.
39. **Bigger, truer 3D seat view (C1).**
    - On desktop the viewer is a large sticky panel beside the seat map. It stays in view while you pick and is about the viewport's height.
    - A full-screen mode fills the window; Esc closes it and page scroll is locked meanwhile.
    - The camera keeps a constant ~74° horizontal field of view whatever the panel's shape, so the whole screen is always in frame, as from a real seat.
    - Each seat view shows its distance to the screen centre and its off-centre angle, both computed from the model's eye points (same maths as the original prototype).
40. **Home "Our halls" is a showroom, not a row of cards.**
    - One big hall photo with three large tabs (C1, C2, C3). It advances on its own every 6.5 s, pauses on hover or when off screen, and stops for good once you pick a hall or if reduced motion is on.
    - Each hall shows its seat count and lowest ticket price, both read from its seat layout and price list (`getHallShowcase`), plus its features.
    - The main button books that hall's next show in the coming week. C1 says "Pick a seat in 3D" because only C1 has the 3D view. With no show coming up, it goes to the schedule.
    - Accent colours: C1 amber, C2 cyan, C3 violet. On phones the tabs use short names (Standard / Atmos / IMAX) and sit over the bottom of the photo.
    - The C2 and C3 photos are still the placeholder screen images.
41. **Every hero button books.** "Learn more" is gone from the hero.
    - Coming-soon films are on sale ahead of time. From release day, opening films take every C3 (IMAX) show and C2's two evening shows (`OPENING_SLOTS` in `src/data/seed/showtimes.ts`). Those shows can be booked now, like any other.
    - Their hero slides say "Book Early" and show "First show: Fri 18 Dec 11:00 AM · IMAX", which goes straight to seats.
    - Their movie pages show an "Opening week" schedule, starting on release day, with a "Book early" button.
    - The "Save the date" cards get a "Book early" button whenever the film has shows on sale.
    - Event pages are real now. `/events/dunesday` lists the opening weekend of both films (`FeaturedEvent.movieIds`) with time pills, so the Dunesday "Book Tickets" button ends in a booking.
    - The trailer button stays as the secondary action on slides that have a trailer.
    - "Learn more" remains only on offer cards, where there's nothing to book.
