/** Placeholder brand + cinema config. Replace once the owner answers section 15 of the spec. */
export const siteConfig = {
  name: "Misty Lite Cinema",
  shortName: "Misty Lite",
  tagline: "Cinema, elevated. Premium screens, reserved seating, unforgettable nights.",
  description:
    "Book tickets at Misty Lite Cinema: the latest movies in three halls, with Standard, Dolby Atmos and IMAX screens. Pick your exact seat.",
  locale: "en-LK",
  currency: "LKR",
  timezone: "Asia/Colombo",
  defaultCountry: "LK",
  reservedSeating: true,
  cinema: {
    slug: "misty-lite-colombo",
    name: "Misty Lite Cinema, Colombo",
    address: "123 Galle Road, Colombo 03",
    city: "Colombo",
    phone: "+94 11 234 5678",
    mapUrl: "https://maps.google.com/?q=Colombo+03",
    hours: [
      { days: "Mon – Thu", time: "10:00 AM – 11:30 PM" },
      { days: "Fri – Sun", time: "9:00 AM – 1:00 AM" },
    ],
  },
  nav: [
    { id: "now-showing", label: "Movies", href: "/movies" },
    { id: "coming-soon", label: "Coming Soon", href: "/movies#coming-soon" },
    { id: "experiences", label: "Experiences", href: "/screens" },
    { id: "offers", label: "Offers", href: "/offers" },
  ],
  social: [
    { name: "Instagram", href: "https://instagram.com" },
    { name: "Facebook", href: "https://facebook.com" },
    { name: "YouTube", href: "https://youtube.com" },
  ],
} as const;
