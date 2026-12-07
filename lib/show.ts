// The awards-night show presented from /admin/show.
// The categories are edited at /admin/show/edit and saved in Redis. The list below
// is only the starting point (drawn from the 2026 nominations), used until the
// first save and by "Reset to the suggestions".
// Nominees are colleague ids from data/colleagues.json, so photos and names stay in sync.
import { findColleague } from "./shared";

export type Category = {
  name: string;
  tagline: string;
  nominees: { id: string; line: string }[];
  /** Colleague id of the winner; one of the nominees, or "" while undecided. */
  winner: string;
  /** One line read out with the winner. */
  why: string;
};

export const SHOW = {
  edition: "4th Edition · 2026",
  tagline: "The awards nobody asked for, and everybody deserves.",
  stats: [
    { value: "32", label: "colleagues on the ballot" },
    { value: "110", label: "nominations submitted" },
  ],
  teaser: "You nominated each other for…",
  teaserLines: ["…your lunches.", "…your moustaches.", "…never being in the office.", "…your slides."],
  finale: { title: "Félicitations à tous", line: "Thank you for nominating, laughing and showing up. See you at the 5th edition." },
};

export const DEFAULT_CATEGORIES: Category[] = [
  {
    name: "The Moustache Policy Award",
    tagline: "For the most iconic trademark",
    nominees: [
      { id: "dennis-zabeida", line: "Five Movember nominations and counting" },
      { id: "thibault-burnotte", line: "The headphones. You know the ones." },
      { id: "francois-xavier-groulx", line: "The only ALL-CAPS name on Teams" },
      { id: "patrick-raimondi", line: "“Tac-tac-tac.” “1, 2, 3.” “Le volet X.”" },
    ],
    winner: "dennis-zabeida",
    why: "For taking Movember so seriously we expect a national moustache policy",
  },
  {
    name: "The Sandwich Stability Award",
    tagline: "For the most legendary lunch",
    nominees: [
      { id: "anton-ellegaard", line: "Raw celery, rye bread, occasional salami. Period." },
      { id: "laurent-desrosiers-derome", line: "Sundays are between him and his Tupperware" },
      { id: "jessica-adler", line: "Leak-proof, colour-coded containers" },
      { id: "sara-cholmsky", line: "“BOUS!”" },
    ],
    winner: "anton-ellegaard",
    why: "Operational excellence, one sandwich at a time",
  },
  {
    name: "The Solar Eclipse Award",
    tagline: "For the rarest office sighting",
    nominees: [
      { id: "samuel-ferreira-s", line: "New joiners think he’s a myth" },
      { id: "dominick-ouellet", line: "Spotted once every few years" },
      { id: "erin-fogarty", line: "Harder to find than a free meeting room" },
      { id: "pierre-olivier-bouchard", line: "Next sighting: his next trip to Montréal" },
    ],
    winner: "samuel-ferreira-s",
    why: "Office appearances so rare they come with a certificate of authenticity",
  },
  {
    name: "The Human Laugh Track Award",
    tagline: "For the best soundtrack to our meetings",
    nominees: [
      { id: "athmane-darenfed", line: "Works hard, giggles harder" },
      { id: "simon-booth", line: "Impossible not to laugh around him" },
      { id: "francesco-erriquez", line: "Project meeting or comedy show?" },
      { id: "saul-valery-cano", line: "The most fun MBA in the office" },
    ],
    winner: "athmane-darenfed",
    why: "The audio morale boost every virtual meeting needs",
  },
  {
    name: "The PowerPoint Picasso Award",
    tagline: "For turning slides into art",
    nominees: [
      { id: "jessica-adler", line: "Slides worthy of a gallery" },
      { id: "romain-germond", line: "Every casual chat ends in three pillars" },
      { id: "robin-mazure", line: "Three MECE buckets or nothing" },
      { id: "nicholas-salvo", line: "Every experience becomes a life lesson" },
    ],
    winner: "jessica-adler",
    why: "Living proof that slide making is an art form",
  },
  {
    name: "The Chief Endurance Officer Award",
    tagline: "For the most impressive engine",
    nominees: [
      { id: "eloise-turgeon", line: "8th in her category at a half marathon" },
      { id: "anton-ellegaard", line: "Runs, football and trails, then work" },
      { id: "felix-lasnier", line: "Handstands at the client site" },
      { id: "dennis-zabeida", line: "Did the split at Movember yoga" },
    ],
    winner: "eloise-turgeon",
    why: "As fast in her running shoes as she is in a financial model",
  },
  {
    name: "The Ctrl+Tab Award",
    tagline: "For doing absolutely everything",
    nominees: [
      { id: "sandra-machula", line: "Even her laptop can’t keep up" },
      { id: "ali-alame", line: "Corporate weapon: projects, BD and +1s" },
      { id: "dennis-zabeida", line: "Saving the world, one workstream at a time" },
      { id: "nicholas-salvo", line: "The unofficial MD" },
    ],
    winner: "sandra-machula",
    why: "Proof that we don’t all have the same 24 hours",
  },
  {
    name: "The Office Fashion Week Award",
    tagline: "For the best looks alongside deliverables",
    nominees: [
      { id: "veronique-campbell", line: "Business casual, never boring" },
      { id: "eloise-turgeon", line: "Looks delivered with every deliverable" },
      { id: "nicholas-salvo", line: "Always in a really nice suit" },
      { id: "jessica-adler", line: "Cooler than all of us" },
    ],
    winner: "veronique-campbell",
    why: "Always on trend, and travelling in style",
  },
  {
    name: "The Claude Whisperer Award",
    tagline: "For making the robots work for us",
    nominees: [
      { id: "francois-xavier-groulx", line: "A full client dashboard in 3 days" },
      { id: "jules-regimbald", line: "Do we still need analysts?" },
      { id: "ali-alame", line: "Bought an iPad to fix his phone storage" },
      { id: "robin-mazure", line: "Runs workshops even Claude can’t match" },
    ],
    winner: "francois-xavier-groulx",
    why: "Built a full dashboard with Claude in 3 days, and hit the token limit in 7",
  },
  {
    name: "The Free Therapy Award",
    tagline: "For the best mentor on the team",
    nominees: [
      { id: "timothee-perrin", line: "Should start charging by the hour" },
      { id: "dennis-zabeida", line: "Always focused on our people" },
      { id: "veronique-campbell", line: "Always has the best advice" },
      { id: "simon-booth", line: "An incredible leader" },
    ],
    winner: "timothee-perrin",
    why: "Unlimited support, no ticket required",
  },
  {
    name: "The Unbothered Under Pressure Award",
    tagline: "For staying calm while everything burns",
    nominees: [
      { id: "romain-germond", line: "Suspiciously calm while everything is on fire" },
      { id: "robin-mazure", line: "Relaxed, whatever is going on" },
      { id: "julien-veru", line: "Quiet, locked in, undistracted" },
      { id: "jessica-adler", line: "No drama, all impact" },
    ],
    winner: "romain-germond",
    why: "Suspiciously calm while everything is on fire",
  },
  {
    name: "The Creature of Habit Award",
    tagline: "For the most sacred routine",
    nominees: [
      { id: "ali-alame", line: "It’s always Omnivore" },
      { id: "francesco-erriquez", line: "2 pm. Espresso. Every day." },
      { id: "athmane-darenfed", line: "“Friday beers?” Every single week." },
      { id: "thibault-burnotte", line: "First to suggest Uber Eats" },
    ],
    winner: "ali-alame",
    why: "Kept Omnivore in business, one lunch at a time",
  },
];

export const LIMITS = { categories: 20, nominees: 6, name: 80, tagline: 120, line: 140, why: 200 };

/**
 * Checks and tidies categories sent from the editor. Returns null when the
 * input can't be a show (wrong shape, unknown colleague, too many items).
 */
export function cleanCategories(input: unknown): Category[] | null {
  if (!Array.isArray(input) || input.length > LIMITS.categories) return null;
  const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : null);
  const out: Category[] = [];
  for (const raw of input) {
    if (!raw || typeof raw !== "object") return null;
    const c = raw as Record<string, unknown>;
    const name = text(c.name, LIMITS.name);
    const tagline = text(c.tagline ?? "", LIMITS.tagline);
    const why = text(c.why ?? "", LIMITS.why);
    if (name === null || tagline === null || why === null || !Array.isArray(c.nominees)) return null;
    if (c.nominees.length > LIMITS.nominees) return null;
    const nominees: Category["nominees"] = [];
    for (const n of c.nominees) {
      const id = text((n as Record<string, unknown>)?.id, 80);
      const line = text((n as Record<string, unknown>)?.line ?? "", LIMITS.line);
      if (!id || line === null || !findColleague(id)) return null;
      if (!nominees.some((x) => x.id === id)) nominees.push({ id, line });
    }
    const winner = typeof c.winner === "string" && nominees.some((n) => n.id === c.winner) ? c.winner : "";
    out.push({ name, tagline, nominees, winner, why });
  }
  return out;
}
