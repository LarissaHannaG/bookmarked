import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "quiet" };

/** Starting point only: restyle freely per build, but keep reading from tokens. */
export function Button({ variant = "primary", style, ...rest }: Props) {
  const primary = variant === "primary";
  return (
    <button
      {...rest}
      style={{
        minHeight: 44,
        padding: "0 var(--space-md)",
        borderRadius: "var(--radius-md)",
        border: primary ? "none" : "1px solid var(--color-line)",
        background: primary ? "var(--color-accent)" : "transparent",
        color: primary ? "var(--color-accent-ink)" : "var(--color-ink)",
        fontFamily: "var(--font-body-strong)",
        fontWeight: "var(--font-body-strong-weight)",
        cursor: "pointer",
        transition: "transform var(--motion-fast) var(--motion-easing)",
        ...style,
      }}
    />
  );
}
