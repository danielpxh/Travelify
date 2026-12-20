// Shared Malaysia rules. A text counts as Malaysia-related if it names
// Malaysia or any Malaysian state, federal territory, or well-known place
// below (case-insensitive, whole words). Anything else falls back to the
// geocoder check in the route that uses this.

export const MALAYSIA_STATES = [
  "Johor",
  "Kedah",
  "Kelantan",
  "Melaka",
  "Negeri Sembilan",
  "Pahang",
  "Perak",
  "Perlis",
  "Penang",
  "Sabah",
  "Sarawak",
  "Selangor",
  "Terengganu",
];

export const MALAYSIA_FEDERAL_TERRITORIES = [
  "Kuala Lumpur",
  "Putrajaya",
  "Labuan",
];

// Common alternative names and popular places within Malaysia.
export const MALAYSIA_PLACES = [
  "Malaysia",
  "Malaysian",
  "Pulau Pinang",
  "George Town",
  "Melaka City",
  "Malacca",
  "Ipoh",
  "Alor Setar",
  "Kota Kinabalu",
  "Kuching",
  "Johor Bahru",
  "Shah Alam",
  "Petaling Jaya",
  "Langkawi",
  "Cameron Highlands",
  "Genting Highlands",
  "Batu Caves",
  "Redang",
  "Perhentian",
  "Tioman",
  "Pangkor",
  "Taman Negara",
  "Kinabalu",
  "Mulu",
  "Sepang",
];

const ALL_TERMS = [
  ...MALAYSIA_STATES,
  ...MALAYSIA_FEDERAL_TERRITORIES,
  ...MALAYSIA_PLACES,
];

// Build one regex with word boundaries, escaping any special characters.
const MALAYSIA_PATTERN = new RegExp(
  `\\b(?:${ALL_TERMS.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`,
  "i"
);

/** True if the text names Malaysia or a known Malaysian place. */
export function mentionsMalaysia(text: string): boolean {
  return MALAYSIA_PATTERN.test(text);
}

/** The message shown when a request breaks the Malaysia-only rule. */
export const MALAYSIA_ONLY_MESSAGE =
  "Travelify only plans trips within Malaysia. Please enter a Malaysian state, federal territory or place.";

/**
 * Turns "penang", "KUALA lumpur" or "Pulau pinang" into the standard name
 * used in the app (for example "Penang"). Matching ignores case. Anything not
 * in the list is returned with each word capitalised.
 */
export function canonicalMalaysiaPlace(input: string): string {
  const cleaned = input.trim().replace(/\s+/g, " ");
  const match = ALL_TERMS.find(
    (term) => term.toLowerCase() === cleaned.toLowerCase()
  );
  if (match) return match;
  return cleaned
    .toLowerCase()
    .replace(/\b\p{L}/gu, (letter) => letter.toUpperCase());
}
