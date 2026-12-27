const DAY = 86_400_000;

/** "day 1" on the day you start a book, "day 2" the next calendar day, and so on. */
export function readingDay(startedAt: string | null): string | null {
  if (!startedAt) return null;
  const midnight = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); // UTC so clock changes don't matter
  return `day ${Math.max(1, (midnight(new Date()) - midnight(new Date(startedAt))) / DAY + 1)}`;
}
