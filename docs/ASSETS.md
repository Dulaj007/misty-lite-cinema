# Assets

Source pack: the untouched original downloads, kept locally in `assets/` at the project root (not in the repo). Processed output: `public/assets/`.
Sizes are the optimized output. **PLACEHOLDER** = stand-in imagery to be replaced by real photography/art.

## Used

| File (public/assets/…)                     | Source                         | Size                 | Used for                                                |
| ------------------------------------------ | ------------------------------ | -------------------- | ------------------------------------------------------- |
| `hero/hero-dunesday-bg.webp`               | Gemini_Generated_Image_1ghuaj… | 1600×672, 90 KB      | Hero background (desktop)                               |
| `hero/hero-dunesday-bg-mobile.webp`        | HYNhS-g.jpg                    | 1170×971, 133 KB     | Hero background (mobile crop)                           |
| `hero/hero-dunesday-title.png`             | Code_Generated_Image.png       | 961×114, transparent | Hero title logo (black keyed to alpha)                  |
| `posters/mother-mary.webp`                 | images (3).jpg                 | 449×674              | Movie poster (low-res source)                           |
| `posters/peaky-blinders-immortal-man.webp` | MV5BNTdl…                      | 800×1200             | Movie poster                                            |
| `posters/mortal-kombat-ii.webp`            | MV5BYjFi…                      | 800×1200             | Movie poster                                            |
| `posters/project-hail-mary.webp`           | yihdXomYb5…                    | 800×1200             | Movie poster                                            |
| `posters/avengers-doomsday.webp`           | tqReMZZaug…                    | 800×1200             | Movie poster (Coming Soon)                              |
| `posters/dune-part-three.webp`             | dune-part-three-official…      | 800×1200             | Movie poster (cropped 4:5 → 2:3)                        |
| `screens/screen-standard.webp`             | cHJpdmF0ZS9…                   | 800×533              | Standard screen card — **PLACEHOLDER**                  |
| `screens/screen-dolby-atmos.webp`          | 1764911759384_ccc3.jpg         | 1600×758             | Dolby Atmos card — **PLACEHOLDER**                      |
| `screens/screen-imax.webp`                 | c1-06 (1).jpg                  | 1600×900             | IMAX card — **PLACEHOLDER**                             |
| `offers/offer-tuesdays.webp`               | images (1).jpg                 | 678×452              | Featured offer — **PLACEHOLDER**                        |
| `offers/offer-combo.webp`                  | images.jpg                     | 512×512              | Combo offer — **PLACEHOLDER**                           |
| `offers/offer-members.webp`                | thumb-1920-1411451.jpg         | 1200×675             | Members offer — **PLACEHOLDER**                         |
| `offers/offer-student.webp`                | thumb-1920-1412625.jpg         | 1200×676             | Student offer — **PLACEHOLDER**                         |

### Added in v3

| File (public/…)                                   | Source                                       | Used for                                                                                       |
| ------------------------------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `assets/backdrops/dune-part-three.webp`           | dune-part-three-3840x2160-26846.jpg          | Dune hero slide + movie banner                                                                 |
| `assets/backdrops/avengers-doomsday-smoke.webp`   | 1412554.jpg                                  | Avengers: Doomsday hero slide + banner                                                         |
| `assets/backdrops/peaky-blinders.webp`            | peaky-blinders-the-3840x2160-25562.jpg       | Peaky Blinders hero slide + banner                                                             |
| `assets/backdrops/mother-mary.webp`               | Mother-Mary-RIOTUS-Banner.jpg                | Mother Mary hero slide (banner text painted out, 1280×720)                                     |
| `assets/backdrops/project-hail-mary.webp`         | images.jpg                                   | Project Hail Mary hero slide (**low-res 691×289**, replace with a larger still)                |
| `assets/posters/{hunger-games…, narnia…, hexed, street-fighter}.webp` | generated                | **PLACEHOLDER** posters ("Official poster coming soon")                                        |
| `models/c1/cinema_shell.glb`, `models/c1/seat.glb` | LiteCinemas-3D-Booking repo                 | C1 3D hall                                                                                     |

### No longer used (kept out of the repo)

- `brand/logo-misty-lite.png`: replaced by the SVG mark in `src/components/brand-logo.tsx`.
- `backdrops/avengers-doomsday.webp`: replaced by `avengers-doomsday-smoke.webp`.
- `screens/screen-vip.webp`: the VIP screen type was removed.
- `seats/seats-row.webp`: the "Your seat is waiting" closer it belonged to was replaced by the Members section.

## Not used (and why)

- `Gemini_Generated_Image_2ju98…`, `…_33oxve…`, `…_hqsvc…`, `…_j3riz…`, `…_9bu5j…`, `…_wfo02…`, `HYNhS-WbkAAE8EC.jpg`, `…Es8EC`, `…vAE8EC`: design mockups and baked-in text strips (reference only).
- `download.png`, `download (1).png`: laptop mockups.
- `colombo-sri-lanka-august-10-260nw-…webp`: stock photo with a Shutterstock watermark.
- `images (2).jpg` (Hunger Games poster, 184×273): too low-resolution for a poster slot.
- `1412873.jpg`, `thumb-1920-1412625.jpg` duplicates, `avengers-doomsday-poster-highlights…`, `doctor-doom…avif` (other than backdrop), `c1-06 (2|3).jpg`: duplicates or unused art.

## Trademarks

No IMAX / Dolby logos are shipped (`ScreenType.logoUrl` is null). Add them only for certified screens.
