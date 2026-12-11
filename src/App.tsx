import { tokens } from "../design/tokens";
import { Button } from "./components/Button";
import { Stack } from "./components/Stack";

/**
 * Placeholder screen: shows the current tokens so it's obvious whether the
 * design step has happened. Replace it with the core flow from BRIEF.md.
 */
export default function App() {
  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "var(--space-xl) var(--space-md)" }}>
      <Stack gap="lg">
        <Stack gap="sm">
          <small>52 Builds · new build</small>
          <h1>Unstyled on purpose</h1>
          <p style={{ color: "var(--color-muted)" }}>
            Fill in BRIEF.md, then ask Claude to start the design step. These swatches update as soon as design/tokens.ts changes.
          </p>
        </Stack>
        <Stack row gap="sm" style={{ flexWrap: "wrap" }}>
          {Object.entries(tokens.color).map(([name, hex]) => (
            <Stack key={name} gap="xs" style={{ width: 88 }}>
              <div style={{ height: 56, borderRadius: "var(--radius-sm)", background: hex, border: "1px solid var(--color-line)" }} />
              <small>{name}</small>
            </Stack>
          ))}
        </Stack>
        <Stack row gap="sm">
          <Button>Primary action</Button>
          <Button variant="quiet">Secondary</Button>
        </Stack>
      </Stack>
    </main>
  );
}
