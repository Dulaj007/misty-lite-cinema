/** Types mirror the Prisma models in the spec (section 7) so Phase 2 can swap fixtures for the DB. */

export type MovieStatus = "COMING_SOON" | "NOW_SHOWING" | "ARCHIVED";
export type ScreenFormat = "STANDARD" | "DOLBY_ATMOS" | "IMAX";
export type ShowtimeStatus = "SCHEDULED" | "CANCELLED";
export type OfferType = "PERCENT_OFF" | "FIXED_OFF" | "BOGO" | "COMBO" | "INFO_ONLY";

export interface Cinema {
  id: string;
  slug: string;
  name: string;
  address: string;
  city: string;
  timezone: string;
  phone: string | null;
  mapUrl: string | null;
}

export interface ScreenType {
  id: string;
  slug: string;
  format: ScreenFormat;
  name: string;
  tagline: string;
  description: string;
  features: string[];
  imageUrl: string;
  logoUrl: string | null;
  sortOrder: number;
}

/** A physical hall. The cinema has three: C1, C2, C3. */
export interface Screen {
  id: string;
  cinemaId: string;
  screenTypeId: string;
  name: string; // "C1"
}

export interface Movie {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  synopsis: string;
  runtimeMin: number;
  rating: string;
  genres: string[];
  cast: string[];
  director: string | null;
  language: string | null;
  releaseDate: string; // ISO
  posterUrl: string;
  backdropUrl: string | null;
  trailerUrl: string | null;
  status: MovieStatus;
  sortOrder: number;
  /** Ambient brand colour sampled from the poster (UI glows). Phase 2: `accentColor String?`. */
  accentColor: string | null;
  /** Show in the home hero showcase. Phase 2: `isFeatured Boolean @default(false)`. */
  isFeatured: boolean;
  /**
   * Hero treatment. "art": full-bleed backdrop. "poster": floating poster over an ambient
   * background (the backdrop if there is one, else a blurred poster). null = art if a backdrop exists.
   * Phase 2: `heroLayout String?`.
   */
  heroLayout: "art" | "poster" | null;
  /** Which side the hero copy sits on, so it never covers the subject. Phase 2: `heroAlign String @default("left")`. */
  heroAlign: "left" | "right";
}

export interface Showtime {
  id: string;
  movieId: string;
  screenId: string;
  startsAt: string; // ISO, UTC
  is3D: boolean;
  language: string | null;
  status: ShowtimeStatus;
  priceTierId: string;
}

export interface FeaturedEvent {
  id: string;
  slug: string;
  eyebrow: string;
  dateLabel: string;
  eventDate: string | null;
  title: string;
  titleLogoUrl: string | null;
  bgImageUrl: string;
  bgImageMobileUrl: string | null;
  bgVideoUrl: string | null;
  /** Films the event shows (a double feature has two). Its page sells their shows on the event date. */
  movieIds: string[];
  primaryCtaLabel: string;
  primaryCtaHref: string;
  /** One-line hook under the title. Phase 2: `subtitle String?`. */
  subtitle: string | null;
  accentColor: string | null;
  /** Posters shown beside the hero copy (a double feature shows both). Phase 2: derive from linked movies. */
  posterUrls: string[];
  trailerUrl: string | null;
  startsAt: string;
  endsAt: string | null;
  isActive: boolean;
  sortOrder: number;
}

export interface Offer {
  id: string;
  slug: string;
  tag: string;
  title: string;
  description: string;
  validity: string; // display line, e.g. "Every Tuesday · All standard screens"
  terms: string;
  imageUrl: string;
  type: OfferType;
  value: number | null;
  promoCode: string | null;
  membersOnly: boolean;
  isFeatured: boolean;
  validFrom: string;
  validTo: string | null;
  isActive: boolean;
}

/* ---------- View models returned by server/queries ---------- */

export type Availability = "AVAILABLE" | "ALMOST_FULL" | "SOLD_OUT";

export interface ShowtimeView {
  id: string;
  startsAt: string;
  timeLabel: string; // "6:45 PM" in the cinema timezone
  format: ScreenFormat;
  is3D: boolean;
  availability: Availability;
  screenName: string;
}

export interface ScheduleGroup {
  format: ScreenFormat;
  label: string;
  showtimes: ShowtimeView[];
}

export interface ScheduleMovie {
  movie: Pick<
    Movie,
    "id" | "slug" | "title" | "posterUrl" | "rating" | "runtimeMin" | "genres" | "cast"
  >;
  groups: ScheduleGroup[];
}

export interface ShowDate {
  date: string; // YYYY-MM-DD in the cinema timezone
  label: string; // "Today" | "Tomorrow" | "Sat 5"
  weekday: string; // "Fri"
  day: string; // "27"
  isToday: boolean;
  longLabel: string; // "Friday, 27 October"
}

export const FORMAT_LABELS: Record<ScreenFormat, string> = {
  STANDARD: "Standard",
  DOLBY_ATMOS: "Dolby Atmos",
  IMAX: "IMAX",
};

export const FORMAT_SLUGS: Record<ScreenFormat, string> = {
  STANDARD: "standard",
  DOLBY_ATMOS: "dolby-atmos",
  IMAX: "imax",
};

export const FORMATS = Object.keys(FORMAT_LABELS) as ScreenFormat[];

export const FORMAT_SHORT: Record<ScreenFormat, string> = {
  STANDARD: "Std",
  DOLBY_ATMOS: "Atmos",
  IMAX: "IMAX",
};

export interface NextShow {
  id: string;
  href: string;
  label: string; // "Tonight 7:45 PM · IMAX"
}

/** One slide of the home hero showcase (featured event or popular movie). */
export interface HeroSlide {
  id: string;
  kind: "event" | "movie";
  eyebrow: string;
  title: string;
  titleLogoUrl: string | null;
  tagline: string | null;
  rating: string | null;
  meta: string[];
  /** Background. "art": full-bleed wide key art. "poster": ambient wash (no wide image available). */
  layout: "art" | "poster";
  /** Side the copy sits on (md+); the posters sit on the outer edge, beside it. Phones always put it at the bottom. */
  align: "left" | "right";
  bgImageUrl: string | null;
  bgImageMobileUrl: string | null;
  posterUrl: string | null;
  /** Posters shown beside the copy (md+) so the film is instantly recognisable. */
  posters: string[];
  accent: string;
  primary: { label: string; href: string };
  trailerUrl: string | null;
  nextShow: NextShow | null;
  /** Words before the next-show link: "Next show" (playing now) or "First show" (booking early). */
  nextShowLead: string;
}

/* ---------- Halls and seats ---------- */

export type Vec3 = [number, number, number];
/** BOX: couple box (two seats sold together). ODC: regular seat with full / half tickets. */
export type SeatType = "BOX" | "ODC";
export type TicketKind = "box" | "full" | "half";

export interface HallSeat {
  id: string; // "F8"
  row: string;
  number: number;
  type: SeatType;
  /** Couple boxes: "A5-A6". Both seats are always selected together. */
  pairId: string | null;
}

/** One row of the seat map; blocks are separated by the aisle. */
export interface HallRow {
  row: string;
  type: SeatType;
  left: HallSeat[];
  right: HallSeat[];
}

/** The 3D model of a hall (only C1 has one so far). Three.js coordinates, metres. */
export interface Hall3D {
  shellUrl: string;
  seatUrl: string;
  screen: { center: Vec3; width: number; height: number };
  projectorLens: Vec3 | null;
  entranceDoor: Vec3 | null;
  seats: { id: string; position: Vec3; eye: Vec3 }[];
  seatEnds: Vec3[];
}

/** One hall as presented on the home page showcase. */
export interface HallShowcase {
  hall: string; // "C1"
  type: ScreenType;
  seatCount: number | null;
  /** Adult ticket price (or couple-box seat price), in LKR. */
  priceFrom: number | null;
  hasCoupleBoxes: boolean;
  has3D: boolean;
  /** The next bookable show in this hall, so "Showtimes" can go straight to seats. */
  nextShow: { href: string; label: string } | null;
}

export interface HallLayout {
  screenId: string;
  name: string; // "C1"
  /** Back row first; the screen is drawn below the last row (as on the cinema's own booking page). */
  rows: HallRow[];
  prices: Record<TicketKind, number | null>;
  seatCount: number;
  view3d: Hall3D | null;
}
