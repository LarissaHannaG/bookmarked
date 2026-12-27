/**
 * Design tokens: the ONLY place this build's look is defined.
 * Direction: Butter (see design/DIRECTION.md).
 * Components read from here (web: via CSS variables from src/theme.ts).
 * Never hardcode colours, sizes, radii or fonts anywhere else.
 */
export const tokens = {
  color: {
    bg: "#F7E594",          // butter: every screen
    surface: "#F7E594",     // no cards: inputs and sheets sit on the same yellow
    ink: "#1C1917",         // all text
    muted: "#1C1917BF",     // ink at 75%: authors, counts, captions
    line: "#1C19174D",      // ink at 30%: dividers between rows
    lineStrong: "#1C1917",  // under section labels, outlines, tabs
    accent: "#1C1917",      // progress fill, button outline (no colour accent)
    accentInk: "#F7E594",   // text on a filled ink element
    danger: "#B3261E",
  },

  /** Book "covers": tonal stripes, [stripe, light stripe]. Picked once per book, then fixed. */
  books: [
    { name: "tomato", stripe: "#E2553A", light: "#EFA293" },
    { name: "sage", stripe: "#8FB996", light: "#C1D8C5" },
    { name: "merlot", stripe: "#570301", light: "#A37473" },
    { name: "sky", stripe: "#BAD6FD", light: "#D9E8FE" },
    { name: "rose", stripe: "#F5BAD5", light: "#FAD9E8" },
    { name: "lilac", stripe: "#B9A4E0", light: "#D8CDEE" },
  ],
  bookStripe: 5, // px width of each stripe

  font: {
    display: { family: "Fraunces", weight: "380", variation: '"SOFT" 100, "opsz" 48' },
    body: { family: "Figtree", weight: "400", variation: "normal" },
    bodyStrong: { family: "Figtree", weight: "600", variation: "normal" },
    googleFontsUrl:
      "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT@9..144,300..500,100&family=Figtree:wght@400;500;600&display=swap",
  },

  // size / lineHeight in px
  type: {
    label: { size: 10, lineHeight: 14 },     // Figtree 600, uppercase, tracking.caps
    caption: { size: 12.5, lineHeight: 16 }, // authors, "4 of 9"
    body: { size: 15, lineHeight: 21 },
    lead: { size: 19, lineHeight: 23 },      // list names, book titles (serif)
    title: { size: 36, lineHeight: 36 },     // "hi larissa,", list page title (serif)
    display: { size: 112, lineHeight: 96 },  // the big stat number (serif)
  },

  tracking: { caps: "0.16em", display: "-0.015em", huge: "-0.04em" },

  stroke: { hairline: 1, progress: 8 }, // px: line width, progress bar height

  star: { sm: 14, md: 20, gap: 2, stroke: 1.5 }, // px: in a list / on the rating screen; stroke is on a 24-unit star

  opacity: { faded: 0.5 }, // inactive tab, rating lines you didn't pick

  space: { xs: 4, sm: 8, md: 16, lg: 24, xl: 40, xxl: 64 },

  radius: { sm: 3, md: 3, lg: 3, pill: 999 }, // 3 = book covers; everything round is a pill

  // No shadows in this direction.
  shadow: {
    none: { y: 0, blur: 0, opacity: 0 },
    soft: { y: 0, blur: 0, opacity: 0 },
    lifted: { y: 0, blur: 0, opacity: 0 },
  },

  motion: {
    fast: 120, // ms
    base: 220,
    slow: 400,
    easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", // web only
  },
} as const;

export type Tokens = typeof tokens;
