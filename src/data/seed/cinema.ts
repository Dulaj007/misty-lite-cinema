import { siteConfig } from "@/lib/config";
import type { Cinema, Screen, ScreenType } from "@/lib/types";

export const cinema: Cinema = {
  id: "cinema-1",
  slug: siteConfig.cinema.slug,
  name: siteConfig.cinema.name,
  address: siteConfig.cinema.address,
  city: siteConfig.cinema.city,
  timezone: siteConfig.timezone,
  phone: siteConfig.cinema.phone,
  mapUrl: siteConfig.cinema.mapUrl,
};

// Brand logos (IMAX / Dolby) are intentionally null: trademarked, only add once the screens are certified.
export const screenTypes: ScreenType[] = [
  {
    id: "st-standard",
    slug: "standard",
    format: "STANDARD",
    name: "Standard Cinema",
    tagline: "Crystal-clear projection and immersive sound.",
    description:
      "Our core auditoriums pair sharp digital projection with surround sound and comfortable reserved seating.",
    features: ["4K digital projection", "Couple boxes", "Reserved seating"],
    imageUrl: "/assets/screens/screen-standard.webp",
    logoUrl: null,
    sortOrder: 1,
  },
  {
    id: "st-dolby",
    slug: "dolby-atmos",
    format: "DOLBY_ATMOS",
    name: "Dolby Atmos",
    tagline: "Multi-dimensional surround sound.",
    description:
      "Sound that moves around and above you. Object-based audio places every effect exactly where it belongs.",
    features: ["Object-based audio", "Overhead speakers", "Premium seating"],
    imageUrl: "/assets/screens/screen-dolby-atmos.webp",
    logoUrl: null,
    sortOrder: 2,
  },
  {
    id: "st-imax",
    slug: "imax",
    format: "IMAX",
    name: "IMAX",
    tagline: "Maximum immersion with stunning visuals and sound.",
    description:
      "A giant screen and powerful sound system built to fill your entire field of view.",
    features: ["Laser projection", "Giant screen", "Powerful sound"],
    imageUrl: "/assets/screens/screen-imax.webp",
    logoUrl: null,
    sortOrder: 3,
  },
];

/** The three halls. C1 is the hall modelled in 3D (see src/data/halls). */
export const screens: Screen[] = [
  { id: "hall-c1", cinemaId: cinema.id, screenTypeId: "st-standard", name: "C1" },
  { id: "hall-c2", cinemaId: cinema.id, screenTypeId: "st-dolby", name: "C2" },
  { id: "hall-c3", cinemaId: cinema.id, screenTypeId: "st-imax", name: "C3" },
];
