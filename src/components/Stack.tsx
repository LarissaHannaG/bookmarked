import type { CSSProperties, ReactNode } from "react";

type Space = "xs" | "sm" | "md" | "lg" | "xl" | "xxl";

/** Vertical (or horizontal) stack with token spacing. */
export function Stack({ gap = "md", row = false, style, children }: { gap?: Space; row?: boolean; style?: CSSProperties; children: ReactNode }) {
  return <div style={{ display: "flex", flexDirection: row ? "row" : "column", gap: `var(--space-${gap})`, ...style }}>{children}</div>;
}
