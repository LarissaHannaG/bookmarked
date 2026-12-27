import { tokens } from "../design/tokens";

/** Turns the design tokens into CSS variables on :root and loads the fonts. */
export function applyTheme() {
  const t = tokens;
  const vars: Record<string, string> = {};

  for (const [k, v] of Object.entries(t.color)) vars[`--color-${kebab(k)}`] = v;
  for (const [k, v] of Object.entries(t.space)) vars[`--space-${k}`] = `${v}px`;
  for (const [k, v] of Object.entries(t.radius)) vars[`--radius-${k}`] = `${v}px`;
  for (const [k, v] of Object.entries(t.type)) {
    vars[`--type-${k}-size`] = `${v.size}px`;
    vars[`--type-${k}-line`] = `${v.lineHeight}px`;
  }
  for (const [k, v] of Object.entries(t.shadow)) {
    vars[`--shadow-${k}`] = v.opacity ? `0 ${v.y}px ${v.blur}px rgba(0,0,0,${v.opacity})` : "none";
  }
  for (const k of ["display", "body", "bodyStrong"] as const) {
    vars[`--font-${kebab(k)}`] = `${quote(t.font[k].family)}, system-ui, sans-serif`;
    vars[`--font-${kebab(k)}-weight`] = t.font[k].weight;
    vars[`--font-${kebab(k)}-variation`] = t.font[k].variation;
  }
  vars["--font-display"] = `${quote(t.font.display.family)}, Georgia, serif`;
  for (const [k, v] of Object.entries(t.tracking)) vars[`--tracking-${k}`] = v;
  for (const [k, v] of Object.entries(t.stroke)) vars[`--stroke-${k}`] = `${v}px`;
  for (const [k, v] of Object.entries(t.star)) vars[`--star-${k}`] = k === "stroke" ? `${v}` : `${v}px`;
  for (const [k, v] of Object.entries(t.opacity)) vars[`--opacity-${k}`] = `${v}`;
  t.books.forEach((b, i) => {
    vars[`--book-${i}-stripe`] = b.stripe;
    vars[`--book-${i}-light`] = b.light;
  });
  vars["--book-stripe"] = `${t.bookStripe}px`;
  vars["--motion-fast"] = `${t.motion.fast}ms`;
  vars["--motion-base"] = `${t.motion.base}ms`;
  vars["--motion-slow"] = `${t.motion.slow}ms`;
  vars["--motion-easing"] = t.motion.easing;

  const root = document.documentElement;
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);

  if (t.font.googleFontsUrl && !document.querySelector("link[data-fonts]")) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = t.font.googleFontsUrl;
    link.dataset.fonts = "";
    document.head.appendChild(link);
  }
}

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
const quote = (f: string) => (/\s/.test(f) && !f.includes(",") ? `"${f}"` : f);
