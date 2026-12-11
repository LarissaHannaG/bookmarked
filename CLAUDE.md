# Working rules for this build

This is one build from Larissa's **52 Builds** challenge: one small thing built with AI every week, logged at https://larissahannag.github.io/52-builds/.
Every build should look completely different. Design quality is part of the work, not an afterthought.

Read `BRIEF.md` before doing anything. It defines the core flow and the look.

## Order of work

1. **Design first, code second.** Don't build screens until `design/DIRECTION.md` exists and `design/tokens.ts` holds its values.
2. **Core flow next.** Build the core flow from `BRIEF.md` end to end, unstyled details are fine, before anything else.
3. **Then polish** the look until it matches the direction.
4. When the core flow works, remind Larissa to **record a 5–10 second demo clip**.

## The design step

When asked to start the design (or when `design/DIRECTION.md` doesn't exist yet):

1. From `BRIEF.md`, propose **three clearly different visual directions**: different palette, type pairing, shape language and mood. Not three shades of one idea. At least one should take the brief's "bold choice" further than feels safe.
2. Put them side by side in **one self-contained page, `design/directions.html`**. For each direction show: name + one-line idea, colour swatches with hex values, the type pairing at real sizes, and a mock of the app's key screen (phone-sized for iPhone builds) using those tokens. Open it for her to look at.
3. She picks one (or mixes) and art-directs it. Iterate in `directions.html` until she's happy. Expect blunt, specific feedback ("remove the cards", "less transparency"); apply exactly what she asks, nothing extra.
4. Write the result to **`design/DIRECTION.md`**: direction name, the idea in one sentence, palette (name + hex), fonts, the bold choice, and 2–3 rules (e.g. "no shadows", "one accent colour, used only for the primary action").
5. Fill **`design/tokens.ts`** with those values.

## Styling rules

- **Every colour, font, size, spacing, radius, shadow and duration comes from `design/tokens.ts`.** No hardcoded values in components. If a token is missing, add it to `tokens.ts` first.
- Don't add a UI library or component kit. The primitives in this template are enough; build the rest by hand so the design stays specific.
- Check the result on a small phone width (375px) as well as larger screens.
- Accessibility basics: readable contrast, tap targets ≥ 44px, visible focus states (web), respect reduced motion.

## Scope rules

- **Only build what's in the brief's core flow.** If something seems worth adding (drag and drop, accounts, settings, animations beyond the basics…), **ask first** and default to the simplest version that works. Ideas go into the brief's "not in v1" list.
- Prefer local state / localStorage over a backend unless the brief says otherwise.
- Small, working steps. Run the app after each meaningful change.

## Notes for the weekly log

Keep `NOTES.md` up to date as you go, in one-liners:
- when you (the AI) went in a wrong direction and how Larissa corrected it, in honest terms,
- lessons she states,
- rough time per session if she mentions it.
These feed the Sunday log entry, so keep them factual.

## Platform notes

### Web (Vite + React + TypeScript)
- `npm install`, then `npm run dev`. Build with `npm run build`; it must pass before calling something done.
- Tokens become CSS variables in `src/theme.ts` (e.g. `var(--color-accent)`, `var(--space-md)`). Use those in CSS.
- Fonts: set `tokens.font.googleFontsUrl`; `theme.ts` loads it.
- Deploy: GitHub Pages or Vercel. For Pages set `base` in `vite.config.ts` to `/<repo-name>/`.

### iPhone (Expo + React Native + TypeScript)
- Also read `AGENTS.md`: Expo changes fast, check the versioned docs instead of relying on memory, and always install packages with `npx expo install`.
- `npm install`, then `npx expo start` and open in **Expo Go** on the phone. Typecheck with `npx tsc --noEmit` before calling something done.
- Use `theme` from `src/theme.ts` (built from the tokens) in `StyleSheet.create`.
- Fonts: install with `npx expo install expo-font @expo-google-fonts/<font>`, load with `useFonts` in `App.tsx`, and put the loaded family names into `tokens.font`.
- Sharing: a link via Expo Go (`npx expo start --tunnel`) is enough for the log; TestFlight only if she asks.
