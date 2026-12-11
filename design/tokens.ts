/**
 * Design tokens: the ONLY place this build's look is defined.
 *
 * The slots stay the same every week; the values change completely.
 * Everything below is a deliberately plain grey placeholder: if the app
 * looks like this, the design step hasn't happened yet.
 *
 * Fill it from the chosen direction in design/DIRECTION.md.
 * Components read from here (web: via CSS variables, iPhone: via `theme`).
 * Never hardcode colours, sizes, radii or fonts anywhere else.
 */
export const tokens = {
  color: {
    bg: "#f2f2f2",        // page / screen background
    surface: "#ffffff",   // cards, sheets, inputs
    ink: "#1a1a1a",       // main text
    muted: "#6b6b6b",     // secondary text, captions
    line: "#d9d9d9",      // borders, dividers
    accent: "#1a1a1a",    // primary actions, highlights
    accentInk: "#ffffff", // text/icons on accent
    danger: "#b3261e",
  },

  font: {
    // Web: families from Google Fonts (see googleFontsUrl).
    // iPhone: load with @expo-google-fonts/* and use the loaded family names.
    display: { family: "system-ui", weight: "700" },
    body: { family: "system-ui", weight: "400" },
    bodyStrong: { family: "system-ui", weight: "600" },
    googleFontsUrl: "", // e.g. "https://fonts.googleapis.com/css2?family=...&display=swap"
  },

  // size / lineHeight in px
  type: {
    caption: { size: 13, lineHeight: 18 },
    body: { size: 16, lineHeight: 24 },
    lead: { size: 19, lineHeight: 28 },
    title: { size: 28, lineHeight: 32 },
    display: { size: 44, lineHeight: 46 },
  },

  space: { xs: 4, sm: 8, md: 16, lg: 24, xl: 40, xxl: 64 },

  radius: { sm: 6, md: 12, lg: 20, pill: 999 },

  // y offset, blur radius, opacity of black
  shadow: {
    none: { y: 0, blur: 0, opacity: 0 },
    soft: { y: 4, blur: 16, opacity: 0.08 },
    lifted: { y: 10, blur: 30, opacity: 0.14 },
  },

  motion: {
    fast: 120, // ms
    base: 220,
    slow: 400,
    easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", // web only
  },
} as const;

export type Tokens = typeof tokens;
