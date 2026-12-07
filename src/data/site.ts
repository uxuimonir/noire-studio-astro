// Site wide settings. Change the studio details here once and every page follows.

export const site = {
  name: "Noiré",
  wordmark: "NOIRÉ",
  email: "tanjimislam27@gmail.com",
  city: "Lisbon",
  status: "Booking from January 2027",
  bookingLong: "Booking projects from January 2027",
  descriptor: "Independent studio for art direction, identity and spatial design. Lisbon, working everywhere.",
  footerNote: "© 2026 Noiré Studio (demo). Built with the NOIRÉ 2 system.",
  heroVideo: "/media/hero.mp4",
};

export const primaryNav = [
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Journal", href: "/journal" },
  { label: "Contact", href: "/contact" },
];

export const mobileNav = [{ label: "Home", href: "/" }, ...primaryNav];

export const footerPages = [{ label: "Home", href: "/" }, ...primaryNav];

export const footerElsewhere = [
  { label: "Instagram ↗", href: "https://www.instagram.com/" },
  { label: "Are.na ↗", href: "https://www.are.na/" },
  { label: "LinkedIn ↗", href: "https://www.linkedin.com/" },
];

export const legalLinks = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

export const stats = [
  { value: "14", label: "Years of practice" },
  { value: "120+", label: "Projects delivered" },
  { value: "9", label: "Museum partners" },
  { value: "32", label: "Awards and features" },
];

export const processSteps = [
  { number: "01", title: "Listen", text: "We spend a week with your material, archive and people before drawing anything." },
  { number: "02", title: "Draft", text: "Small studies on paper and in the room. We cut more than we keep." },
  { number: "03", title: "Make", text: "Full-scale prototypes, proofs and samples until it holds up in use." },
  { number: "04", title: "Hand over", text: "Files, guides and training so the work lasts without us." },
];

export const processImages = [
  "ysPqCQDzZekUFQx7THFxIwiQY8.jpg",
  "MXJJWwJTymEsmNtOCJPlll3p4E.jpg",
  "6If5Yq5DVQ70Cvj4NKBe3uHzoeU.jpg",
  "f1wLystiRO1m6T5iXlmMgdUdhwE.jpg",
];

// Photos that cross fade beside the testimonial quote
export const testimonialPhotos = [
  "YMiTWkYF7oBfALtH5SnogOmmCCc.jpg",
  "0B0YMvv1fWz0Kr7IAiCXmBmqs.jpg",
  "ysPqCQDzZekUFQx7THFxIwiQY8.jpg",
];

export const workCategories = ["Exhibition", "Spatial", "Editorial", "Art Direction", "Identity", "Digital"];

/** Path of a downloaded image in /public/images */
export const img = (file?: string) => (file ? `/images/${file}` : "");
